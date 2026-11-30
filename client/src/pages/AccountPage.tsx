import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { getOrders } from "../api";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatPrice, type Order } from "../types";

export default function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .catch(() => setOrders([]));
  }, []);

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
    <main className="auth-page account-page">
      <h1>My account</h1>
      <dl className="account-details" data-testid="account-details">
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
        <dt>Member since</dt>
        <dd>{memberSince}</dd>
      </dl>

      <h2>Order history</h2>
      {orders === null && <p>Loading orders...</p>}
      {orders?.length === 0 && <p data-testid="no-orders">You haven't placed any orders yet.</p>}
      {orders && orders.length > 0 && (
        <ul className="order-list" data-testid="order-list">
          {orders.map((order) => (
            <li key={order.id}>
              <Link to={`/orders/${order.id}`}>
                <span>
                  <strong>Order #{order.id}</strong> · {formatDate(order.createdAt)}
                </span>
                <span>
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} items ·{" "}
                  {formatPrice(order.totalCents)}
                </span>
                <span className={order.status === "PAID" ? "badge paid" : "badge"}>
                  {order.status === "PAID" ? "Paid" : "Awaiting payment"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="primary" onClick={handleLogout}>
        Log out
      </button>
    </main>
  );
}
