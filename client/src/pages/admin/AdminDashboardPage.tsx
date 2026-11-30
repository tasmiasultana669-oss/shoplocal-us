import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getAdminStats } from "../../api";
import AdminNav from "../../components/AdminNav";
import { formatPrice, type AdminStats } from "../../types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <main>
      <h1>Admin</h1>
      <AdminNav />
      {error && <p role="alert">{error}</p>}
      {stats && (
        <>
          <div className="stat-cards">
            <div className="stat-card" data-testid="stat-revenue">
              <span>Revenue</span>
              <strong>{formatPrice(stats.revenueCents)}</strong>
            </div>
            <div className="stat-card" data-testid="stat-orders">
              <span>Paid orders</span>
              <strong>{stats.paidOrders}</strong>
            </div>
            <Link to="/admin/orders?status=PAID" className="stat-card" data-testid="stat-to-ship">
              <span>Waiting to ship</span>
              <strong>{stats.ordersToShip}</strong>
            </Link>
          </div>

          <h2>Low stock (5 or fewer)</h2>
          {stats.lowStock.length === 0 ? (
            <p>All products are well stocked.</p>
          ) : (
            <ul className="low-stock" data-testid="low-stock">
              {stats.lowStock.map((product) => (
                <li key={product.id}>
                  <Link to={`/admin/products/${product.id}/edit`}>{product.name}</Link>
                  <span className={product.stock === 0 ? "stock out" : "stock"}>
                    {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
