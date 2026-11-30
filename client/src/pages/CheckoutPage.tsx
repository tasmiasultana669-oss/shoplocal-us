import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  ApiError,
  getCartQuote,
  getPaymentMode,
  getShippingMethods,
  getSupportedStates,
  placeOrder,
} from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice, type CartQuote, type ShippingAddress, type ShippingMethod } from "../types";

export default function CheckoutPage() {
  const { items } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: user?.name ?? "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    zip: "",
  });
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [states, setStates] = useState<string[]>([]);
  const [methods, setMethods] = useState<ShippingMethod[]>([]);
  const [paymentMode, setPaymentMode] = useState<"stripe" | "demo" | null>(null);
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    getSupportedStates().then(setStates).catch(() => setStates([]));
    getShippingMethods().then(setMethods).catch(() => setMethods([]));
    getPaymentMode()
      .then((res) => setPaymentMode(res.mode))
      .catch(() => setPaymentMode(null));
  }, []);

  // Live totals from the server whenever the cart, state or shipping changes
  useEffect(() => {
    if (items.length === 0) return;
    getCartQuote(items, address.state, shippingMethod)
      .then(setQuote)
      .catch((err: Error) => setError(err.message));
  }, [items, address.state, shippingMethod]);

  function update(field: keyof ShippingAddress, value: string) {
    setAddress((prev) => ({ ...prev, [field]: value }));
    setError(null); // hide old errors once the shopper starts fixing them
    setProblems([]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setProblems([]);
    setPlacing(true);
    try {
      const { redirectUrl } = await placeOrder(items, address, shippingMethod);
      if (redirectUrl.startsWith("http")) {
        window.location.assign(redirectUrl); // Stripe's secure payment page
      } else {
        navigate(redirectUrl, { state: { justOrdered: true } });
      }
    } catch (err) {
      setError((err as Error).message);
      if (err instanceof ApiError) setProblems(err.problems);
      setPlacing(false);
    }
  }

  if (items.length === 0) {
    return (
      <main>
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
        <Link to="/">Continue shopping</Link>
      </main>
    );
  }

  const freeShippingMessage = (method: ShippingMethod) => {
    if (!quote || method.freeOverCents === null) return null;
    const remaining = method.freeOverCents - quote.subtotalCents;
    return remaining > 0 ? `Add ${formatPrice(remaining)} more for free shipping` : null;
  };

  return (
    <main>
      <h1>Checkout</h1>

      {searchParams.get("canceled") && (
        <p className="notice" role="status">
          Payment was canceled. Your cart is still here whenever you're ready.
        </p>
      )}
      {paymentMode === "demo" && (
        <p className="notice" role="status" data-testid="demo-banner">
          Demo payment mode: orders are marked paid without a card. Add a Stripe test key to
          take test card payments.
        </p>
      )}

      <form className="cart-layout" onSubmit={handleSubmit} noValidate>
        <div className="checkout-sections">
          <section className="auth-form">
            <h2>Shipping address</h2>
            <label>
              Full name
              <input
                autoComplete="name"
                data-testid="full-name"
                value={address.fullName}
                onChange={(e) => update("fullName", e.target.value)}
              />
            </label>
            <label>
              Street address
              <input
                autoComplete="address-line1"
                data-testid="address-line1"
                value={address.addressLine1}
                onChange={(e) => update("addressLine1", e.target.value)}
              />
            </label>
            <label>
              Apt, suite, etc. (optional)
              <input
                autoComplete="address-line2"
                value={address.addressLine2}
                onChange={(e) => update("addressLine2", e.target.value)}
              />
            </label>
            <div className="address-row">
              <label>
                City
                <input
                  autoComplete="address-level2"
                  data-testid="city"
                  value={address.city}
                  onChange={(e) => update("city", e.target.value)}
                />
              </label>
              <label>
                State
                <select
                  autoComplete="address-level1"
                  data-testid="state-select"
                  value={address.state}
                  onChange={(e) => update("state", e.target.value)}
                >
                  <option value="">Choose</option>
                  {states.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                ZIP code
                <input
                  autoComplete="postal-code"
                  inputMode="numeric"
                  data-testid="zip"
                  value={address.zip}
                  onChange={(e) => update("zip", e.target.value)}
                />
              </label>
            </div>
          </section>

          <fieldset className="auth-form shipping-options">
            <legend>Shipping method</legend>
            {methods.map((method) => (
              <label key={method.id} className="radio-option">
                <input
                  type="radio"
                  name="shipping"
                  value={method.id}
                  data-testid={`shipping-${method.id}`}
                  checked={shippingMethod === method.id}
                  onChange={() => setShippingMethod(method.id)}
                />
                <span>
                  <strong>{method.label}</strong> · {method.estimate}
                  <br />
                  <small>
                    {method.freeOverCents !== null
                      ? `${formatPrice(method.priceCents)}, free over ${formatPrice(method.freeOverCents)}`
                      : formatPrice(method.priceCents)}
                  </small>
                  {freeShippingMessage(method) && shippingMethod === method.id && (
                    <small className="free-hint"> · {freeShippingMessage(method)}</small>
                  )}
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <aside className="summary" aria-label="Order summary">
          <h2>Order summary</h2>
          {quote && (
            <>
              <ul className="summary-lines">
                {quote.lines.map((line) => (
                  <li key={line.productId}>
                    <span>
                      {line.name} × {line.quantity}
                    </span>
                    <span>{formatPrice(line.lineTotalCents)}</span>
                  </li>
                ))}
              </ul>
              <dl>
                <dt>Subtotal</dt>
                <dd data-testid="subtotal">{formatPrice(quote.subtotalCents)}</dd>
                <dt>Shipping</dt>
                <dd data-testid="shipping">
                  {quote.shippingCents === 0 ? "FREE" : formatPrice(quote.shippingCents)}
                </dd>
                <dt>Sales tax</dt>
                <dd data-testid="tax">{address.state ? formatPrice(quote.taxCents) : "Choose a state"}</dd>
                <dt className="total">Total</dt>
                <dd className="total" data-testid="total">
                  {formatPrice(quote.totalCents)}
                </dd>
              </dl>
            </>
          )}

          {error && (
            <div role="alert" className="form-error" data-testid="checkout-error">
              {error}
              {problems.length > 0 && (
                <ul>
                  {problems.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
              {problems.length > 0 && <Link to="/cart">Review your cart</Link>}
            </div>
          )}

          <button type="submit" className="primary" disabled={placing || !quote} data-testid="place-order">
            {placing
              ? "Placing order..."
              : paymentMode === "stripe"
                ? "Continue to payment"
                : "Place order"}
          </button>
          {paymentMode === "stripe" && (
            <small className="in-cart">You'll pay securely on Stripe's checkout page.</small>
          )}
        </aside>
      </form>
    </main>
  );
}
