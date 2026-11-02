import { useEffect, useState } from "react";
import { getMyOrders } from "../../api/orders";
import OrderCard from "../../components/OrderCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { History } from "lucide-react";

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getMyOrders().then(setOrders).finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingSpinner />;
  if (orders.length === 0) return <EmptyState icon={History} title="No order history yet" />;

  return (
    <div className="grid grid-cols-3">
      {orders.map((order) => <OrderCard key={order.id} order={order} />)}
    </div>
  );
}
