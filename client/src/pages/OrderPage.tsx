import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router";
import { getOrder } from "../api";
import { useCart } from "../context/CartContext";
import { STATUS_LABELS, formatDate, formatPrice, type Order } from "../types";

export default function OrderPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { clearCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cartCleared = useRef(false);

  // True only right after checkout (Stripe adds session_id; demo mode passes state)
  const justOrdered =
    searchParams.has("session_id") ||
    Boolean((location.state as { justOrdered?: boolean } | null)?.justOrdered);

  function load() {
    if (!id) return;
    getOrder(id)
      .then(setOrder)
      .catch((err: Error) =>
        setError(err.message === "Not found" ? "We couldn't find that order." : err.message),
      );
  }

  useEffect(load, [id]);

  // Empty the cart once the payment is confirmed
  useEffect(() => {
    if (order?.status === "PAID" && justOrdered && !cartCleared.current) {
      cartCleared.current = true;
      clearCart();
    }
  }, [order, justOrdered, clearCart]);

  if (error) {
    return (
      <main>
        <p role="alert">{error}</p>
        <Link to="/account">Back to my account</Link>
      </main>
    );
  }
  if (!order) return <main><p>Loading your order...</p></main>;

  return (
    <main className="order-page" data-testid="order-page">
      {order.status === "SHIPPED" || order.status === "DELIVERED" || order.status === "CANCELED" ? (
        <>
          <h1>Order #{order.id}</h1>
          <p className={order.status === "CANCELED" ? "notice" : "added"} data-testid="order-status">
            Status: {STATUS_LABELS[order.status]}
            {order.status === "SHIPPED" && ". It's on its way!"}
            {order.status === "CANCELED" && ". Any payment will be refunded."}
          </p>
        </>
      ) : order.status === "PAID" ? (
        <>
          <h1>{justOrdered ? "Thank you for your order!" : `Order #${order.id}`}</h1>
          <p className="added" data-testid="order-status">
            Order #{order.id} is confirmed and paid
            {order.paidAt ? ` on ${formatDate(order.paidAt)}` : ""}.
          </p>
        </>
      ) : (
        <>
          <h1>Order #{order.id}</h1>
          <p className="notice" data-testid="order-status">
            We're waiting for payment confirmation.{" "}
            <button type="button" className="link-button" onClick={load}>
              Check again
            </button>
          </p>
        </>
      )}

      <div className="cart-layout">
        <section className="auth-form">
          <h2>Items</h2>
          <ul className="summary-lines">
            {order.items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatPrice(item.priceCents * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <h2>Shipping to</h2>
          <address>
            {order.fullName}
            <br />
            {order.addressLine1}
            {order.addressLine2 && (
              <>
                <br />
                {order.addressLine2}
              </>
            )}
            <br />
            {order.city}, {order.state} {order.zip}
          </address>
        </section>

        <aside className="summary" aria-label="Order total">
          <h2>Total</h2>
          <dl>
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotalCents)}</dd>
            <dt>Shipping ({order.shippingMethod})</dt>
            <dd>{order.shippingCents === 0 ? "FREE" : formatPrice(order.shippingCents)}</dd>
            <dt>Sales tax ({order.state})</dt>
            <dd>{formatPrice(order.taxCents)}</dd>
            <dt className="total">Total</dt>
            <dd className="total" data-testid="order-total">
              {formatPrice(order.totalCents)}
            </dd>
          </dl>
          <Link to="/account">View all orders</Link>
          <Link to="/">Continue shopping</Link>
        </aside>
      </div>
    </main>
  );
}
