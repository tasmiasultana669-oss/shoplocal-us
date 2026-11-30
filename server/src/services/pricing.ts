import { prisma } from "../db/prisma";

export interface RequestedItem {
  productId: number;
  quantity: number;
}

export interface PricedLine {
  productId: number;
  name: string;
  imageUrl: string;
  priceCents: number;
  stock: number;
  quantity: number;
  lineTotalCents: number;
}

export function isValidItemList(items: unknown): items is RequestedItem[] {
  return Array.isArray(items) && items.every(isValidItem);
}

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

// Looks up real prices and stock in the database. The browser only sends
// ids and quantities, so nobody can change a price in their browser.
export async function priceCart(items: RequestedItem[]) {
  const ids = items.map((item) => item.productId);
  const products = await prisma.product.findMany({ where: { id: { in: ids } } });

  const lines: PricedLine[] = [];
  const problems: string[] = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || !product.isActive) {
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

  return { lines, problems };
}
