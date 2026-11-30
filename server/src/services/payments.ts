import Stripe from "stripe";

// Stripe is used when STRIPE_SECRET_KEY is in .env (use a TEST key: sk_test_...).
// Without a key, the store runs in "demo payment" mode: orders are marked
// paid right away and no card is charged. Handy for local development and tests.
const secretKey = process.env.STRIPE_SECRET_KEY;
export const stripe = secretKey ? new Stripe(secretKey) : null;
export const paymentMode = stripe ? "stripe" : "demo";

if (secretKey && !secretKey.startsWith("sk_test_")) {
  console.warn("⚠️  STRIPE_SECRET_KEY is not a test key. Use sk_test_... for this project.");
}

export interface OrderForPayment {
  items: { name: string; priceCents: number; quantity: number }[];
  shippingCents: number;
  shippingLabel: string;
  taxCents: number;
}

// Turns an order into the line items Stripe shows on its checkout page.
// Shipping and tax are added as their own lines so the Stripe total
// matches our total to the cent.
export function buildStripeLineItems(order: OrderForPayment) {
  const line = (name: string, unitAmount: number, quantity = 1) => ({
    quantity,
    price_data: { currency: "usd", unit_amount: unitAmount, product_data: { name } },
  });

  const lineItems = order.items.map((item) => line(item.name, item.priceCents, item.quantity));
  if (order.shippingCents > 0) lineItems.push(line(`Shipping: ${order.shippingLabel}`, order.shippingCents));
  if (order.taxCents > 0) lineItems.push(line("Sales tax", order.taxCents));
  return lineItems;
}
