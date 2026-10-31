import { useEffect, useState } from "react";
import { getMyOrders } from "../../api/orders";
import OrderCard from "../../components/OrderCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { ClipboardList } from "lucide-react";

const ACTIVE_STATUSES = ["Order Confirmed", "Preparing", "Ready for Pickup"];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getMyOrders().then(setOrders).finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingSpinner />;

  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));

  if (activeOrders.length === 0) {
    return <EmptyState icon={ClipboardList} title="No active orders" description="Orders you place will appear here." />;
  }

  return (
    <div className="grid grid-cols-3">
      {activeOrders.map((order) => <OrderCard key={order.id} order={order} />)}
    </div>
  );
}
