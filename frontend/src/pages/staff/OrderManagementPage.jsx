import { useEffect, useState } from "react";
import { getAllOrders, updateOrderStatus } from "../../api/orders";
import { getErrorMessage } from "../../api/client";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { ClipboardList, RefreshCw } from "lucide-react";
import { formatCAD } from "../../utils/formatters";

const NEXT_STATUS = {
  "Order Confirmed": "Preparing",
  Preparing: "Ready for Pickup",
  "Ready for Pickup": "Picked Up",
};

export default function OrderManagementPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    setIsLoading(true);
    getAllOrders(statusFilter ? { status: statusFilter } : {}).then((data) => {
      setOrders(data);
      setIsLoading(false);
    });
  }

  useEffect(() => { load(); }, [statusFilter]);

  async function advanceStatus(order) {
    const nextStatus = NEXT_STATUS[order.status];
    if (!nextStatus) return;
    try {
      await updateOrderStatus(order.id, nextStatus);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function markNotPickedUp(order) {
    setError("");
    try {
      await updateOrderStatus(order.id, "Not Picked Up");
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {["Order Confirmed", "Preparing", "Ready for Pickup", "Picked Up", "Cancelled"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button className="btn btn-secondary" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {isLoading ? <LoadingSpinner /> : orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No orders found" />
      ) : (
        <div className="card">
          <table className="table">
            <thead><tr><th>Token</th><th>Student</th><th>Pickup Time</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.token}</td>
                  <td>{o.student_name}</td>
                  <td>{o.pickup_start_time} - {o.pickup_end_time}</td>
                  <td>{o.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}</td>
                  <td>{formatCAD(o.total_amount)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td style={{ display: "flex", gap: 6 }}>
                    {NEXT_STATUS[o.status] && (
                      <button className="btn btn-primary btn-sm" onClick={() => advanceStatus(o)}>
                        Mark {NEXT_STATUS[o.status]}
                      </button>
                    )}
                    {o.status === "Ready for Pickup" && (
                      <button className="btn btn-danger btn-sm" onClick={() => markNotPickedUp(o)}>
                        Mark Not Picked Up
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
