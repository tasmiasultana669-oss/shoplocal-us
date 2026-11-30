import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null; // RequireAuth makes sure we only get here when logged in

  const memberSince = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <main className="auth-page">
      <h1>My account</h1>
      <dl className="account-details" data-testid="account-details">
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Member since</dt>
        <dd>{memberSince}</dd>
      </dl>
      <p className="in-cart">Your order history will appear here after checkout is added.</p>
      <button type="button" className="primary" onClick={handleLogout}>
        Log out
      </button>
    </main>
  );
}
