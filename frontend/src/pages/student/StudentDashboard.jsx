import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMenu } from "../../api/menu";
import { getMyOrders } from "../../api/orders";
import { useAuth } from "../../context/AuthContext";
import FoodCard from "../../components/FoodCard";
import OrderCard from "../../components/OrderCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { useCart } from "../../context/CartContext";
import { ClipboardList } from "lucide-react";

const ACTIVE_STATUSES = ["Order Confirmed", "Preparing", "Ready for Pickup"];

export default function StudentDashboard() {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMenu(), getMyOrders()])
      .then(([menuData, ordersData]) => {
        setMenu(menuData);
        setOrders(ordersData);
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingSpinner />;

  const activeOrders = orders.filter((o) => ACTIVE_STATUSES.includes(o.status));

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ margin: "0 0 4px" }}>Welcome back, {user?.name}!</h2>
        <p style={{ margin: 0, color: "var(--color-text-muted)" }}>Here's what's happening at the canteen today.</p>
      </div>

      {activeOrders.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3>Your Active Orders</h3>
          <div className="grid grid-cols-3">
            {activeOrders.map((order) => <OrderCard key={order.id} order={order} />)}
          </div>
        </div>
      )}

      <h3>Today's Menu</h3>
      {menu.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No menu published yet" description="Please check back later." />
      ) : (
        <div className="grid grid-cols-4">
          {menu.slice(0, 8).map((item) => <FoodCard key={item.id} item={item} onAdd={addItem} />)}
        </div>
      )}
      <div style={{ marginTop: 16 }}>
        <Link to="/student/menu" className="btn btn-secondary">View Full Menu</Link>
      </div>
    </div>
  );
}
