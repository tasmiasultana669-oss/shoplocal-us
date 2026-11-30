import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { getAdminOrders, updateOrderStatus } from "../../api";
import AdminNav from "../../components/AdminNav";
import { STATUS_LABELS, formatDate, formatPrice, type AdminOrder, type OrderStatus } from "../../types";

const ACTION_LABELS: Partial<Record<OrderStatus, string>> = {
  SHIPPED: "Mark shipped",
  DELIVERED: "Mark delivered",
  CANCELED: "Cancel order",
};

export default function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") ?? "";
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOrders(null);
    getAdminOrders(status)
      .then(setOrders)
      .catch((err: Error) => setError(err.message));
  }, [status]);

  async function changeStatus(order: AdminOrder, next: OrderStatus) {
    if (next === "CANCELED") {
      const ok = window.confirm(
        `Cancel order #${order.id}? Items go back into stock. If the customer paid with Stripe, refund them in the Stripe dashboard.`,
      );
      if (!ok) return;
    }
    setError(null);
    try {
      const updated = await updateOrderStatus(order.id, next);
      setOrders((prev) =>
        prev?.map((o) =>
          o.id === updated.id ? { ...o, status: updated.status, nextStatuses: updated.nextStatuses } : o,
        ) ?? null,
      );
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main>
      <h1>Admin</h1>
      <AdminNav />
      <div className="admin-toolbar">
        <h2>Orders</h2>
        <label>
          Show{" "}
          <select
            value={status}
            data-testid="status-filter"
            onChange={(e) => setSearchParams(e.target.value ? { status: e.target.value } : {})}
          >
            <option value="">All orders</option>
            {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && <p role="alert" className="form-error">{error}</p>}
      {orders === null && !error && <p>Loading orders...</p>}
      {orders?.length === 0 && <p data-testid="no-orders">No orders here.</p>}
      {orders && orders.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table" data-testid="admin-orders">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Ship to</th>
                <th>Total</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} data-testid="admin-order-row">
                  <td>
                    <strong>#{order.id}</strong>
                    <br />
                    <small>{formatDate(order.createdAt)}</small>
                  </td>
                  <td>
                    {order.user.name}
                    <br />
                    <small>{order.user.email}</small>
                  </td>
                  <td>
                    {order.items.map((item) => (
                      <div key={item.id}>
                        {item.name} × {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td>
                    {order.city}, {order.state}
                    <br />
                    <small>{order.shippingMethod}</small>
                  </td>
                  <td>{formatPrice(order.totalCents)}</td>
                  <td>
                    <span className={`badge status-${order.status.toLowerCase()}`} data-testid="order-status">
                      {STATUS_LABELS[order.status]}
                    </span>
                  </td>
                  <td className="actions">
                    {order.nextStatuses.map((next) => (
                      <button
                        key={next}
                        type="button"
                        className={next === "CANCELED" ? "link-button danger" : "small-button"}
                        onClick={() => changeStatus(order, next)}
                      >
                        {ACTION_LABELS[next] ?? next}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
