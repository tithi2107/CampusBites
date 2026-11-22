import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { formatCAD } from "../utils/formatters";

export default function OrderCard({ order }) {
  return (
    <Link to={`/student/orders/${order.id}`} className="card" style={{ display: "block", color: "inherit" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Token: {order.token}</div>
          <div style={{ fontSize: 13, color: "var(--color-text-muted)", marginTop: 4 }}>
            {order.pickup_date} &middot; {order.pickup_start_time} - {order.pickup_end_time}
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div style={{ marginTop: 10, fontSize: 13, color: "var(--color-text-muted)" }}>
        {order.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}
      </div>
      <div style={{ marginTop: 8, fontWeight: 700 }}>{formatCAD(order.total_amount)}</div>
    </Link>
  );
}
