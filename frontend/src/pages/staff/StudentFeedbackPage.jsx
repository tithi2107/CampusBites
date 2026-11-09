import { useEffect, useState } from "react";
import { getAllFeedback } from "../../api/reports";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { Star } from "lucide-react";

export default function StudentFeedbackPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getAllFeedback().then(setData);
  }, []);

  if (!data) return <LoadingSpinner />;

  return (
    <div>
      <div className="card stat-card" style={{ marginBottom: 20, maxWidth: 240 }}>
        <span className="stat-label">Average Rating</span>
        <span className="stat-value">{data.average_rating ?? "—"} / 5</span>
        <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>{data.total_feedback} reviews</span>
      </div>

      {data.records.length === 0 ? <EmptyState icon={Star} title="No feedback submitted yet" /> : (
        <div className="card">
          <table className="table">
            <thead><tr><th>Date</th><th>Rating</th><th>Comment</th></tr></thead>
            <tbody>
              {data.records.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</td>
                  <td>{r.comment || <span style={{ color: "var(--color-text-muted)" }}>No comment</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
