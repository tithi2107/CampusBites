const STATUS_CLASS_MAP = {
  "Order Confirmed": "badge-confirmed",
  Preparing: "badge-preparing",
  "Ready for Pickup": "badge-ready",
  "Picked Up": "badge-pickedup",
  "Not Picked Up": "badge-notpickedup",
  Cancelled: "badge-cancelled",
};

export default function StatusBadge({ status }) {
  const className = STATUS_CLASS_MAP[status] || "badge-cancelled";
  return <span className={`badge ${className}`}>{status}</span>;
}
