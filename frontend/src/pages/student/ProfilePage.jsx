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
    </div>
  );
}
