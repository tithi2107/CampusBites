import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { getOrder, cancelOrder } from "../../api/orders";
import { getErrorMessage } from "../../api/client";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import ConfirmDialog from "../../components/ConfirmDialog";
import { formatCAD } from "../../utils/formatters";

const STEPS = ["Order Confirmed", "Preparing", "Ready for Pickup", "Picked Up"];

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  function load() {
    getOrder(orderId).then(setOrder).catch((err) => setError(getErrorMessage(err)));
  }

  useEffect(() => {
    load();
  }, [orderId]);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!order) return <LoadingSpinner />;

  const currentStepIndex = STEPS.indexOf(order.status);

  async function handleCancel() {
    try {
      await cancelOrder(order.id);
      setShowCancelConfirm(false);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
      setShowCancelConfirm(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 600 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2 style={{ margin: 0 }}>Token: {order.token}</h2>
          <p style={{ color: "var(--color-text-muted)", margin: "4px 0" }}>
            {order.pickup_date} &middot; {order.pickup_start_time} - {order.pickup_end_time}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {currentStepIndex >= 0 && (
        <div style={{ display: "flex", gap: 6, margin: "20px 0" }}>
          {STEPS.map((step, idx) => (
            <div key={step} style={{ flex: 1, textAlign: "center" }}>
              <div style={{
                height: 6, borderRadius: 4,
                background: idx <= currentStepIndex ? "var(--color-primary)" : "var(--color-border)",
              }} />
              <div style={{ fontSize: 11, marginTop: 4, color: "var(--color-text-muted)" }}>{step}</div>
            </div>
          ))}
        </div>
      )}

      <table className="table">
        <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
        <tbody>
          {order.items.map((item, idx) => (
            <tr key={idx}>
              <td>{item.name}</td><td>{item.quantity}</td><td>{formatCAD(item.price)}</td><td>{formatCAD(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ textAlign: "right", fontWeight: 700, marginTop: 8 }}>Total: {formatCAD(order.total_amount)}</div>

      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <button className="btn btn-secondary" onClick={load}><RefreshCw size={14} /> Refresh</button>
        {order.status === "Order Confirmed" && (
          <button className="btn btn-danger" onClick={() => setShowCancelConfirm(true)}>Cancel Order</button>
        )}
      </div>

      {showCancelConfirm && (
        <ConfirmDialog
          title="Cancel this order?"
          message="This cannot be undone. Your pickup slot and item stock will be released."
          confirmLabel="Cancel Order"
          danger
          onConfirm={handleCancel}
          onCancel={() => setShowCancelConfirm(false)}
        />
      )}
    </div>
  );
}
