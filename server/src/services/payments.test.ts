import { describe, it, expect } from "vitest";
import { buildStripeLineItems } from "./payments";

const order = {
  items: [
    { name: "Ceramic Coffee Mug", priceCents: 1499, quantity: 2 },
    { name: "Cotton Throw Blanket", priceCents: 3999, quantity: 1 },
  ],
  shippingCents: 599,
  shippingLabel: "Standard",
  taxCents: 280,
};

const total = (items: ReturnType<typeof buildStripeLineItems>) =>
  items.reduce((sum, item) => sum + item.price_data.unit_amount * item.quantity, 0);

describe("buildStripeLineItems", () => {
  it("creates one line per product, plus shipping and tax", () => {
    const items = buildStripeLineItems(order);
    expect(items.map((item) => item.price_data.product_data.name)).toEqual([
      "Ceramic Coffee Mug",
      "Cotton Throw Blanket",
      "Shipping: Standard",
      "Sales tax",
    ]);
  });

  it("adds up to exactly the order total", () => {
    expect(total(buildStripeLineItems(order))).toBe(2998 + 3999 + 599 + 280);
  });

  it("leaves out free shipping and zero tax", () => {
    const items = buildStripeLineItems({ ...order, shippingCents: 0, taxCents: 0 });
    expect(items).toHaveLength(2);
  });

  it("charges in US dollars", () => {
    expect(buildStripeLineItems(order).every((item) => item.price_data.currency === "usd")).toBe(true);
  });
});
