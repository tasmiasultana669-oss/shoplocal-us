import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { getCartQuote, getSupportedStates } from "../api";
import { useCart } from "../context/CartContext";
import { formatPrice, type CartQuote } from "../types";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [states, setStates] = useState<string[]>([]);
  const [state, setState] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSupportedStates().then(setStates).catch(() => setStates([]));
  }, []);

  // Ask the server for real prices and totals whenever the cart or state changes
  useEffect(() => {
    setError(null);
    getCartQuote(items, state)
      .then(setQuote)
      .catch((err: Error) => setError(err.message));
  }, [items, state]);

  if (items.length === 0) {
    return (
      <main>
        <h1>Your cart</h1>
        <p data-testid="empty-cart">Your cart is empty.</p>
        <Link to="/">Continue shopping</Link>
      </main>
    );
  }

  return (
    <main>
      <h1>Your cart</h1>

      {error && <p role="alert">{error}</p>}
      {quote?.problems.map((problem) => (
        <p key={problem} className="notice" role="status">
          {problem}
        </p>
      ))}

      {quote && (
        <div className="cart-layout">
          <ul className="cart-lines">
            {quote.lines.map((line) => (
              <li key={line.productId} className="cart-line" data-testid="cart-line">
                <img src={line.imageUrl} alt="" />
                <div className="cart-line-info">
                  <Link to={`/products/${line.productId}`}>{line.name}</Link>
                  <p>{formatPrice(line.priceCents)} each</p>
                </div>
                <div className="qty" aria-label={`Quantity of ${line.name}`}>
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateQuantity(line.productId, line.quantity - 1)}
                  >
                    −
                  </button>
                  <span data-testid="line-quantity">{line.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={line.quantity >= line.stock}
                    onClick={() => updateQuantity(line.productId, line.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <p className="line-total">{formatPrice(line.lineTotalCents)}</p>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => removeItem(line.productId)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <aside className="summary" aria-label="Order summary">
            <h2>Order summary</h2>
            <label>
              Shipping state
              <select
                value={state}
                data-testid="state-select"
                onChange={(e) => setState(e.target.value)}
              >
                <option value="">Choose a state</option>
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <dl>
              <dt>Subtotal ({quote.itemCount} items)</dt>
              <dd data-testid="subtotal">{formatPrice(quote.subtotalCents)}</dd>
              <dt>Sales tax</dt>
              <dd data-testid="tax">{state ? formatPrice(quote.taxCents) : "Choose a state"}</dd>
              <dt className="total">Total</dt>
              <dd className="total" data-testid="total">
                {formatPrice(quote.totalCents)}
              </dd>
            </dl>
            <button
              type="button"
              className="primary"
              data-testid="checkout-button"
              disabled={quote.lines.length === 0}
              onClick={() => navigate("/checkout")}
            >
              Checkout
            </button>
            <button type="button" className="link-button" onClick={clearCart}>
              Empty cart
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
