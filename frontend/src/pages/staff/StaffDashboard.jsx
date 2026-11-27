import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChefHat,
  ClipboardList,
  QrCode,
  UtensilsCrossed,
  CalendarClock,
  RefreshCw,
  Clock,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { getAllOrders } from "../../api/orders";
import { getMenu } from "../../api/menu";
import { getInventory } from "../../api/inventory";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import { formatCAD, getCanadaDateString } from "../../utils/formatters";

export default function StaffDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  function loadData() {
    setIsLoading(true);
    setError("");
    const today = getCanadaDateString();
    Promise.all([
      getAllOrders().catch((err) => {
        console.error("Failed to load orders:", err);
        return [];
      }),
      getMenu(today).catch((err) => {
        console.error("Failed to load menu:", err);
        return [];
      }),
      getInventory().catch((err) => {
        console.error("Failed to load inventory:", err);
        return [];
      }),
    ])
      .then(([ordersData, menuData, inventoryData]) => {
        setOrders(Array.isArray(ordersData) ? ordersData : []);
        setMenuItems(Array.isArray(menuData) ? menuData : []);
        setLowStock(Array.isArray(inventoryData) ? inventoryData.filter((i) => i.is_low_stock) : []);
      })
      .catch((err) => {
        setError("Failed to load dashboard data. Please try again.");
        console.error(err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return <LoadingSpinner label="Loading staff dashboard..." />;
  }

  // Calculate operational stats
  const confirmedOrders = orders.filter((o) => o.status === "Order Confirmed");
  const preparingOrders = orders.filter((o) => o.status === "Preparing");
  const readyOrders = orders.filter((o) => o.status === "Ready for Pickup");
  const completedOrders = orders.filter((o) => o.status === "Picked Up");
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (Number(o.total_price) || 0), 0);

  const activeQueue = orders.filter((o) =>
    ["Order Confirmed", "Preparing", "Ready for Pickup"].includes(o.status)
  );

  return (
    <div>
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          marginBottom: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <h2 style={{ margin: 0 }}>Welcome, {user?.name || "Staff Member"}!</h2>
            <span className="badge badge-pickedup">Staff Active</span>
          </div>
          <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: 14 }}>
            Real-time canteen kitchen operations, active queues, and order pickups.
          </p>
        </div>

        <button
          className="btn btn-secondary btn-sm"
          onClick={loadData}
          title="Refresh dashboard data"
        >
          <RefreshCw size={14} /> Refresh Data
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Operational Stats Grid */}
      <div className="grid grid-cols-4" style={{ marginBottom: 24 }}>
        <div className="card stat-card">
          <span className="stat-label">
            <Clock size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
            New / Confirmed
          </span>
          <span className="stat-value">{confirmedOrders.length}</span>
          <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
            Awaiting kitchen prep
          </span>
        </div>

        <div className="card stat-card">
          <span className="stat-label">
            <ChefHat size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
            In Preparation
          </span>
          <span className="stat-value" style={{ color: "var(--color-warning)" }}>
            {preparingOrders.length}
          </span>
          <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
            Currently in kitchen
          </span>
        </div>

        <div className="card stat-card">
          <span className="stat-label">
            <QrCode size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
            Ready for Pickup
          </span>
          <span className="stat-value" style={{ color: "var(--color-primary)" }}>
            {readyOrders.length}
          </span>
          <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
            At counter for pickup
          </span>
        </div>

        <div className="card stat-card">
          <span className="stat-label">
            <TrendingUp size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
            Completed / Sales
          </span>
          <span className="stat-value">{formatCAD(totalRevenue)}</span>
          <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
            {completedOrders.length} orders collected
          </span>
        </div>
      </div>

      {/* Quick Operation Navigation Shortcuts */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 14px", fontSize: 16 }}>Quick Operations</h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link to="/staff/kitchen" className="btn btn-primary btn-sm">
            <ChefHat size={15} /> Kitchen Queue ({activeQueue.length})
          </Link>
          <Link to="/staff/verify-token" className="btn btn-secondary btn-sm">
            <QrCode size={15} /> Verify Token
          </Link>
          <Link to="/staff/orders" className="btn btn-secondary btn-sm">
            <ClipboardList size={15} /> Order Management
          </Link>
          <Link to="/staff/menu" className="btn btn-secondary btn-sm">
            <UtensilsCrossed size={15} /> Menu Management ({menuItems.length})
          </Link>
          <Link to="/staff/pickup-slots" className="btn btn-secondary btn-sm">
            <CalendarClock size={15} /> Pickup Slots
          </Link>
        </div>
      </div>

      {/* Main Content Grid: Active Queue & Today's Menu */}
      <div className="grid grid-cols-2" style={{ marginBottom: 24 }}>
        {/* Active Kitchen & Pickup Queue */}
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 16 }}>Live Queue ({activeQueue.length})</h3>
            <Link
              to="/staff/kitchen"
              style={{ fontSize: 13, fontWeight: 600, color: "var(--color-primary)" }}
            >
              Open Kitchen &rarr;
            </Link>
          </div>

          {activeQueue.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="All caught up!"
              description="No orders currently in the active kitchen or pickup queue."
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Pickup Slot</th>
                  <th>Items</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeQueue.slice(0, 6).map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong style={{ fontFamily: "monospace", color: "var(--color-primary-dark)" }}>
                        {order.token}
                      </strong>
                    </td>
                    <td>
                      <span style={{ fontSize: 13 }}>
                        {order.pickup_start_time} - {order.pickup_end_time}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                        {order.items?.map((i) => `${i.name} (${i.quantity})`).join(", ") || "No items"}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Today's Menu Overview */}
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 16 }}>Today's Menu ({menuItems.length})</h3>
            <Link
              to="/staff/menu"
              style={{ fontSize: 13, fontWeight: 600, color: "var(--color-primary)" }}
            >
              Manage Menu &rarr;
            </Link>
          </div>

          {menuItems.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="No items scheduled"
              description="Create dishes in Menu Management to publish for today's lunch."
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock Available</th>
                </tr>
              </thead>
              <tbody>
                {menuItems.slice(0, 6).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>
                      <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                        {item.category}
                      </span>
                    </td>
                    <td>{formatCAD(item.price)}</td>
                    <td>
                      <span
                        style={{
                          fontWeight: 600,
                          color:
                            item.available_quantity > 0
                              ? "var(--color-primary-dark)"
                              : "var(--color-danger)",
                        }}
                      >
                        {item.available_quantity > 0 ? `${item.available_quantity} plates` : "Sold Out"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="card">
        <h3 style={{ marginTop: 0, fontSize: 16 }}>
          <AlertTriangle size={16} style={{ verticalAlign: "middle", marginRight: 6, color: "var(--color-warning)" }} />
          Low Stock Alerts
        </h3>
        {lowStock.length === 0 ? (
          <EmptyState title="All inventory levels are healthy" />
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Minimum</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((i) => (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td>{i.quantity} {i.unit}</td>
                  <td>{i.minimum_stock_level} {i.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
