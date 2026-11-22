import { useState } from "react";
import { QrCode } from "lucide-react";
import { verifyToken, updateOrderStatus } from "../../api/orders";
import { getErrorMessage } from "../../api/client";
import StatusBadge from "../../components/StatusBadge";
import { formatCAD } from "../../utils/formatters";

export default function TokenVerificationPage() {
  const [tokenInput, setTokenInput] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleVerify(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setOrder(null);
    try {
      const data = await verifyToken(tokenInput.trim());
      setOrder(data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleMarkPickedUp() {
    try {
      const updated = await updateOrderStatus(order.id, "Picked Up");
      setOrder(updated);
      setSuccess("Order marked as picked up.");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const canMarkPickedUp = order && order.status === "Ready for Pickup";

  return (
    <div className="card" style={{ maxWidth: 480 }}>
      <h3 style={{ marginTop: 0 }}><QrCode size={18} style={{ verticalAlign: "middle", marginRight: 6 }} />Verify Pickup Token</h3>
      <form onSubmit={handleVerify} style={{ display: "flex", gap: 10 }}>
        <input
          className="form-input"
          placeholder="e.g. CF-AB12CD"
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
          required
        />
        <button className="btn btn-primary" type="submit">Verify</button>
      </form>

      {error && <div className="alert alert-error" style={{ marginTop: 16 }}>{error}</div>}
      {success && <div className="alert alert-success" style={{ marginTop: 16 }}>{success}</div>}

      {order && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <strong>{order.token}</strong>
            <StatusBadge status={order.status} />
          </div>
          <p>Student: {order.student_name}</p>
          <p>Pickup: {order.pickup_date}, {order.pickup_start_time} - {order.pickup_end_time}</p>
          <ul>
            {order.items.map((i, idx) => <li key={idx}>{i.name} x{i.quantity}</li>)}
          </ul>
          <p>Total: {formatCAD(order.total_amount)}</p>

          {order.status === "Picked Up" ? (
            <div className="alert alert-success">This order has already been collected.</div>
          ) : canMarkPickedUp ? (
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleMarkPickedUp}>Mark as Picked Up</button>
          ) : (
            <div className="alert alert-error">Order must be "Ready for Pickup" before it can be collected (current: {order.status}).</div>
          )}
        </div>
      )}
    </div>
  );
}
