import { describe, it, expect } from "vitest";
import { calculateCartTotals } from "./cart";

describe("calculateCartTotals", () => {
  it("returns zeros for an empty cart", () => {
    expect(calculateCartTotals([])).toEqual({
      itemCount: 0,
      subtotalCents: 0,
      shippingCents: 0,
      taxCents: 0,
      totalCents: 0,
    });
  });

  it("multiplies price by quantity and adds lines together", () => {
    const totals = calculateCartTotals([
      { priceCents: 1499, quantity: 2 }, // 2 mugs = $29.98
      { priceCents: 3999, quantity: 1 }, // 1 blanket = $39.99
    ]);
    expect(totals.itemCount).toBe(3);
    expect(totals.subtotalCents).toBe(6997);
  });

  it("adds no tax until a state is chosen", () => {
    const totals = calculateCartTotals([{ priceCents: 10000, quantity: 1 }]);
    expect(totals.taxCents).toBe(0);
    expect(totals.totalCents).toBe(10000);
  });

  it("adds state sales tax to the total", () => {
    const totals = calculateCartTotals([{ priceCents: 10000, quantity: 1 }], "NY");
    expect(totals.taxCents).toBe(400);
    expect(totals.totalCents).toBe(10400);
  });

  it("charges no tax in a tax-free state", () => {
    expect(calculateCartTotals([{ priceCents: 5000, quantity: 3 }], "OR").taxCents).toBe(0);
  });

  it("rejects a quantity of zero", () => {
    expect(() => calculateCartTotals([{ priceCents: 1000, quantity: 0 }])).toThrow();
  });

  it("rejects a fractional quantity", () => {
    expect(() => calculateCartTotals([{ priceCents: 1000, quantity: 1.5 }])).toThrow();
  });

  it("adds shipping to the total but does not tax it", () => {
    const totals = calculateCartTotals([{ priceCents: 10000, quantity: 1 }], "NY", 599);
    expect(totals.taxCents).toBe(400);
    expect(totals.totalCents).toBe(10000 + 599 + 400);
  });
});
