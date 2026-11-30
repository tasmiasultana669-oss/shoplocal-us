import { Router } from "express";
import { isValidItemList, priceCart } from "../services/pricing";
import { calculateCartTotals } from "../utils/cart";
import { SHIPPING_METHODS, calculateShipping, findShippingMethod } from "../utils/shipping";
import { SUPPORTED_STATES } from "../utils/tax";

export const cartRouter = Router();

// GET /api/cart/states -> ["NY", "NJ", ...]
cartRouter.get("/states", (_req, res) => {
  res.json(SUPPORTED_STATES);
});

// GET /api/cart/shipping-methods
cartRouter.get("/shipping-methods", (_req, res) => {
  res.json(SHIPPING_METHODS);
});

// POST /api/cart/quote
// Body: { "items": [{ "productId": 1, "quantity": 2 }], "state": "NY", "shippingMethod": "standard" }
cartRouter.post("/quote", async (req, res) => {
  const { items, state, shippingMethod } = req.body ?? {};

  if (!isValidItemList(items)) {
    res.status(400).json({ error: "items must be a list of { productId, quantity }" });
    return;
  }
  if (state !== undefined && state !== "" && !SUPPORTED_STATES.includes(state)) {
    res.status(400).json({ error: `We don't ship to ${state} yet` });
    return;
  }
  if (shippingMethod !== undefined && shippingMethod !== "" && !findShippingMethod(shippingMethod)) {
    res.status(400).json({ error: "Unknown shipping method" });
    return;
  }

  try {
    const { lines, problems } = await priceCart(items);
    const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
    const shippingCents = shippingMethod ? calculateShipping(shippingMethod, subtotalCents) : 0;
    const totals = calculateCartTotals(lines, state || undefined, shippingCents);
    res.json({ lines, problems, ...totals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to calculate cart" });
  }
});
