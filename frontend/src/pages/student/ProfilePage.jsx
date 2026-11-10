import { useAuth } from "../../context/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="card" style={{ maxWidth: 480 }}>
      <h3 style={{ marginTop: 0 }}>My Profile</h3>
      <div className="form-group"><label>Name</label><div>{user.name}</div></div>
      <div className="form-group"><label>Email</label><div>{user.email}</div></div>
      <div className="form-group"><label>Roll Number</label><div>{user.roll_number}</div></div>

      <hr style={{ border: "none", borderTop: "1px solid var(--color-border)", margin: "16px 0" }} />

      <h4 style={{ margin: "0 0 8px" }}>Pre-ordering Status</h4>
      {user.is_restricted ? (
        <div className="alert alert-error">
          Your pre-ordering is currently restricted due to repeated no-shows ({user.no_show_count} total).
          Please speak with canteen staff to have this lifted.
        </div>
      ) : (
        <div className="alert alert-success">
          You can place orders normally. No-show count: {user.no_show_count}
        </div>
      )}
    </div>
  );
}
