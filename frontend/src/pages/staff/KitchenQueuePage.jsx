import { useEffect, useState } from "react";
import { getAllOrders, updateOrderStatus } from "../../api/orders";
import { getErrorMessage } from "../../api/client";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { ChefHat } from "lucide-react";

const QUEUE_STATUSES = ["Order Confirmed", "Preparing", "Ready for Pickup"];
const NEXT_STATUS = { "Order Confirmed": "Preparing", Preparing: "Ready for Pickup", "Ready for Pickup": "Picked Up" };

export default function KitchenQueuePage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    getAllOrders().then((data) => {
      const queue = data
        .filter((o) => QUEUE_STATUSES.includes(o.status))
        .sort((a, b) => a.pickup_start_time.localeCompare(b.pickup_start_time));
      setOrders(queue);
      setIsLoading(false);
    });
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // light polling to keep the queue fresh
    return () => clearInterval(interval);
  }, []);

  async function advanceStatus(order) {
    try {
      await updateOrderStatus(order.id, NEXT_STATUS[order.status]);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (isLoading) return <LoadingSpinner />;
  if (orders.length === 0) return <EmptyState icon={ChefHat} title="Kitchen queue is empty" />;

  return (
    <div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="grid grid-cols-3">
        {orders.map((order) => (
          <div key={order.id} className="card">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{order.pickup_start_time} - {order.pickup_end_time}</strong>
              <StatusBadge status={order.status} />
            </div>
            <div style={{ margin: "10px 0", fontSize: 13 }}>
              {order.items.map((i) => <div key={i.name}>{i.name} x{i.quantity}</div>)}
            </div>
            <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>Token: {order.token}</div>
            {NEXT_STATUS[order.status] && (
              <button className="btn btn-primary btn-sm" style={{ marginTop: 10, width: "100%" }} onClick={() => advanceStatus(order)}>
                Mark {NEXT_STATUS[order.status]}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
