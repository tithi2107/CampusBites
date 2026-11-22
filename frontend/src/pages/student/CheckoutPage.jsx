import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getPickupSlots } from "../../api/pickupSlots";
import { placeOrder } from "../../api/orders";
import { getErrorMessage } from "../../api/client";
import { useCart } from "../../context/CartContext";
import LoadingSpinner from "../../components/LoadingSpinner";
import FormInput from "../../components/FormInput";
import { formatCAD } from "../../utils/formatters";

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [slots, setSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getPickupSlots().then((data) => {
      setSlots(data);
      setIsLoading(false);
    });
  }, []);

  if (items.length === 0) {
    return (
      <div className="empty-state">
        Your cart is empty. <Link to="/student/menu">Go to menu</Link>
      </div>
    );
  }

  if (isLoading) return <LoadingSpinner />;

  async function handlePlaceOrder() {
    if (!selectedSlotId) {
      setError("Please select a pickup time slot");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      const order = await placeOrder({
        items: items.map((i) => ({ menu_item_id: i.id, quantity: i.quantity })),
        pickup_slot_id: selectedSlotId,
      });
      clearCart();
      navigate(`/student/order-confirmation/${order.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-2">
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Order Summary</h3>
        {items.map((item) => (
          <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
            <span>{item.name} x{item.quantity}</span>
            <span>{formatCAD(item.price * item.quantity)}</span>
          </div>
        ))}
        <hr style={{ border: "none", borderTop: "1px solid var(--color-border)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
          <span>Total</span>
          <span>{formatCAD(total)}</span>
        </div>
        <p style={{ fontSize: 13, color: "var(--color-text-muted)", marginTop: 14 }}>
          Payment will be made in person at the canteen when you pick up your order.
        </p>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Select Pickup Time</h3>
        {error && <div className="alert alert-error">{error}</div>}
        {slots.length === 0 ? (
          <p style={{ color: "var(--color-text-muted)" }}>No pickup slots are available today.</p>
        ) : (
          <FormInput as="select" value={selectedSlotId} onChange={(e) => setSelectedSlotId(e.target.value)}>
            <option value="">Choose a time slot</option>
            {slots.map((slot) => {
              const full = slot.reserved_count >= slot.max_capacity;
              return (
                <option key={slot.id} value={slot.id} disabled={full}>
                  {slot.start_time} - {slot.end_time} {full ? "(Full)" : `(${slot.max_capacity - slot.reserved_count} left)`}
                </option>
              );
            })}
          </FormInput>
        )}
        <button className="btn btn-primary" style={{ width: "100%" }} onClick={handlePlaceOrder} disabled={isSubmitting}>
          {isSubmitting ? "Placing order..." : "Place Order"}
        </button>
      </div>
    </div>
  );
}
