import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Star } from "lucide-react";
import { getMyOrders } from "../../api/orders";
import { getMyFeedback, submitFeedback } from "../../api/reports";
import { getErrorMessage } from "../../api/client";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import FormInput from "../../components/FormInput";

export default function FeedbackPage() {
  const location = useLocation();
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(location.state?.orderId || "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    Promise.all([getMyOrders(), getMyFeedback()]).then(([orders, feedbackList]) => {
      const feedbackOrderIds = new Set(feedbackList.map((f) => f.order_id));
      const eligible = orders.filter((o) => o.status === "Picked Up" && !feedbackOrderIds.has(o.id));
      setEligibleOrders(eligible);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) return <LoadingSpinner />;

  if (eligibleOrders.length === 0) {
    return <EmptyState icon={Star} title="Nothing to review yet" description="You can give feedback after your orders are picked up." />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await submitFeedback({ order_id: selectedOrderId, rating: Number(rating), comment });
      setSuccess("Thank you for your feedback!");
      setEligibleOrders((prev) => prev.filter((o) => o.id !== selectedOrderId));
      setSelectedOrderId("");
      setComment("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="card" style={{ maxWidth: 480 }}>
      <h3 style={{ marginTop: 0 }}>Rate Your Order</h3>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <FormInput as="select" label="Order" value={selectedOrderId} onChange={(e) => setSelectedOrderId(e.target.value)} required>
          <option value="">Select an order</option>
          {eligibleOrders.map((o) => (
            <option key={o.id} value={o.id}>{o.token} - {o.pickup_date}</option>
          ))}
        </FormInput>

        <FormInput as="select" label="Rating" value={rating} onChange={(e) => setRating(e.target.value)}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? "s" : ""}</option>)}
        </FormInput>

        <FormInput as="textarea" label="Comment (optional)" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />

        <button className="btn btn-primary" type="submit" disabled={!selectedOrderId} style={{ width: "100%" }}>
          Submit Feedback
        </button>
      </form>
    </div>
  );
}
