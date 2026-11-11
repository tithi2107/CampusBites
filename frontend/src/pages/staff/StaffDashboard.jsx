import { useEffect, useState } from "react";
import { getDashboardSummary } from "../../api/reports";
import { getAllOrders } from "../../api/orders";
import { getInventory } from "../../api/inventory";
import LoadingSpinner from "../../components/LoadingSpinner";
import StatusBadge from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import { AlertTriangle } from "lucide-react";

export default function StaffDashboard() {
  const [summary, setSummary] = useState(null);
  const [upcomingOrders, setUpcomingOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardSummary(), getAllOrders(), getInventory()]).then(([summaryData, orders, inventory]) => {
      setSummary(summaryData);
      setUpcomingOrders(
        orders
          .filter((o) => ["Order Confirmed", "Preparing", "Ready for Pickup"].includes(o.status))
          .slice(0, 8)
      );
      setLowStock(inventory.filter((i) => i.is_low_stock));
      setIsLoading(false);
    });
  }, []);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div>
      <div className="grid grid-cols-4" style={{ marginBottom: 24 }}>
        <div className="card stat-card"><span className="stat-label">Pending Orders</span><span className="stat-value">{summary.pending_orders}</span></div>
        <div className="card stat-card"><span className="stat-label">Preparing</span><span className="stat-value">{summary.preparing_orders}</span></div>
        <div className="card stat-card"><span className="stat-label">Completed Today</span><span className="stat-value">{summary.completed_orders}</span></div>
        <div className="card stat-card"><span className="stat-label">Sales Today</span><span className="stat-value">₹{summary.sales_today}</span></div>
      </div>

      <div className="grid grid-cols-2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Upcoming Pickup Orders</h3>
          {upcomingOrders.length === 0 ? (
            <EmptyState title="No upcoming orders" />
          ) : (
            <table className="table">
              <thead><tr><th>Token</th><th>Pickup</th><th>Status</th></tr></thead>
              <tbody>
                {upcomingOrders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.token}</td>
                    <td>{o.pickup_start_time} - {o.pickup_end_time}</td>
                    <td><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>
            <AlertTriangle size={16} style={{ verticalAlign: "middle", marginRight: 6, color: "var(--color-warning)" }} />
            Low Stock Alerts
          </h3>
          {lowStock.length === 0 ? (
            <EmptyState title="All inventory levels are healthy" />
          ) : (
            <table className="table">
              <thead><tr><th>Item</th><th>Quantity</th><th>Minimum</th></tr></thead>
              <tbody>
                {lowStock.map((i) => (
                  <tr key={i.id}>
                    <td>{i.name}</td><td>{i.quantity} {i.unit}</td><td>{i.minimum_stock_level} {i.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
