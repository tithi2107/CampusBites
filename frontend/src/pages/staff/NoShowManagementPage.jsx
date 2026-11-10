import { useEffect, useState } from "react";
import { getNoShows } from "../../api/orders";
import { setStudentRestriction } from "../../api/reports";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";
import { UserX } from "lucide-react";

export default function NoShowManagementPage() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  function load() {
    getNoShows().then((data) => {
      setStudents(data);
      setIsLoading(false);
    });
  }

  useEffect(() => { load(); }, []);

  async function toggleRestriction(student) {
    await setStudentRestriction(student.id, !student.is_restricted);
    load();
  }

  if (isLoading) return <LoadingSpinner />;
  if (students.length === 0) return <EmptyState icon={UserX} title="No no-show history" description="Students with unclaimed orders will appear here." />;

  return (
    <div className="card">
      <p style={{ color: "var(--color-text-muted)", fontSize: 13 }}>
        A student is automatically restricted from placing new orders after repeated no-shows.
        Use the button below to lift or re-apply a restriction after reviewing the student's history.
      </p>
      <table className="table">
        <thead><tr><th>Student</th><th>Email</th><th>No-Show Count</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.email}</td>
              <td>{s.no_show_count}</td>
              <td>{s.is_restricted ? <span style={{ color: "var(--color-danger)" }}>Restricted</span> : "Normal"}</td>
              <td>
                <button className="btn btn-secondary btn-sm" onClick={() => toggleRestriction(s)}>
                  {s.is_restricted ? "Lift Restriction" : "Restrict"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
