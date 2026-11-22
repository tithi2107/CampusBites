import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { getOrder } from "../../api/orders";
import LoadingSpinner from "../../components/LoadingSpinner";
import { formatCAD } from "../../utils/formatters";

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    getOrder(orderId).then(setOrder);
  }, [orderId]);

  if (!order) return <LoadingSpinner />;

  return (
    <div className="card" style={{ maxWidth: 480, margin: "0 auto", textAlign: "center" }}>
      <CheckCircle2 size={48} color="var(--color-primary)" />
      <h2>Order Confirmed!</h2>
      <p style={{ color: "var(--color-text-muted)" }}>Show this token at the canteen counter when you pick up your order.</p>
      <div style={{
        fontSize: 32, fontWeight: 800, letterSpacing: 2, color: "var(--color-primary-dark)",
        background: "var(--color-primary-light)", borderRadius: 10, padding: "16px", margin: "16px 0",
      }}>
        {order.token}
      </div>
      <p>
        Pickup: <strong>{order.pickup_date}, {order.pickup_start_time} - {order.pickup_end_time}</strong>
      </p>
      <p>Total: <strong>{formatCAD(order.total_amount)}</strong> (pay at the counter)</p>
      <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 20 }}>
        <Link to={`/student/orders/${order.id}`} className="btn btn-secondary">View Order</Link>
        <Link to="/student/menu" className="btn btn-primary">Order More</Link>
      </div>
    </div>
  );
}
