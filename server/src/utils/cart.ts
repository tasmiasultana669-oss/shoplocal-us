import { calculateSalesTax } from "./tax";

export interface CartLine {
  priceCents: number;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
}

// Adds up a cart. Tax is only added once the shopper picks a state.
// Tax is charged on the items only (shipping tax rules differ by state).
export function calculateCartTotals(
  lines: CartLine[],
  state?: string,
  shippingCents = 0,
): CartTotals {
  let itemCount = 0;
  let subtotalCents = 0;

  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity < 1) {
      throw new Error("Quantity must be a whole number of at least 1");
    }
    itemCount += line.quantity;
    subtotalCents += line.priceCents * line.quantity;
  }

  const taxCents = state ? calculateSalesTax(subtotalCents, state) : 0;
  return {
    itemCount,
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents: subtotalCents + shippingCents + taxCents,
  };
}
