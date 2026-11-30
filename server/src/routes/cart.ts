import { Router } from "express";
import { prisma } from "../db/prisma";
import { calculateCartTotals } from "../utils/cart";
import { SUPPORTED_STATES } from "../utils/tax";

export const cartRouter = Router();

interface RequestedItem {
  productId: number;
  quantity: number;
}

// GET /api/cart/states -> ["NY", "NJ", ...]
cartRouter.get("/states", (_req, res) => {
  res.json(SUPPORTED_STATES);
});

// POST /api/cart/quote
// Body: { "items": [{ "productId": 1, "quantity": 2 }], "state": "NY" }
// The browser only sends ids and quantities. Prices always come from the database,
// so nobody can change a price in their browser and pay less.
cartRouter.post("/quote", async (req, res) => {
  const { items, state } = req.body ?? {};

  if (!Array.isArray(items) || !items.every(isValidItem)) {
    res.status(400).json({ error: "items must be a list of { productId, quantity }" });
    return;
  }
  if (state !== undefined && state !== "" && !SUPPORTED_STATES.includes(state)) {
    res.status(400).json({ error: `We don't ship to ${state} yet` });
    return;
  }

  try {
    const ids = items.map((item: RequestedItem) => item.productId);
    const products = await prisma.product.findMany({ where: { id: { in: ids } } });

    const lines = [];
    const problems: string[] = [];

    for (const item of items as RequestedItem[]) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        problems.push("An item in your cart is no longer available and was skipped.");
        continue;
      }
      if (product.stock === 0) {
        problems.push(`${product.name} is out of stock.`);
        continue;
      }
      const quantity = Math.min(item.quantity, product.stock);
      if (quantity < item.quantity) {
        problems.push(`Only ${product.stock} of ${product.name} available, so we updated your quantity.`);
      }
      lines.push({
        productId: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        priceCents: product.priceCents,
        stock: product.stock,
        quantity,
        lineTotalCents: product.priceCents * quantity,
      });
    }

    const totals = calculateCartTotals(lines, state || undefined);
    res.json({ lines, problems, ...totals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to calculate cart" });
  }
});

function isValidItem(item: unknown): item is RequestedItem {
  if (typeof item !== "object" || item === null) return false;
  const { productId, quantity } = item as Record<string, unknown>;
  return (
    Number.isInteger(productId) &&
    Number.isInteger(quantity) &&
    (quantity as number) >= 1 &&
    (quantity as number) <= 99
  );
}
