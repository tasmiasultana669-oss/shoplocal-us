import type { Prisma } from "../generated/prisma/client";

export const SORT_OPTIONS = ["newest", "price-asc", "price-desc", "name"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

// Turns the URL query (?q=mug&category=Kitchen&minPrice=10&sort=price-asc)
// into the "where" and "orderBy" objects Prisma needs.
export function buildProductQuery(query: Record<string, unknown>) {
  const where: Prisma.ProductWhereInput = {};

  const q = asText(query.q);
  if (q) {
    where.name = { contains: q, mode: "insensitive" };
  }

  const category = asText(query.category);
  if (category) {
    where.category = category;
  }

  // Shoppers type prices in dollars; the database stores cents
  const minCents = dollarsToCents(query.minPrice);
  const maxCents = dollarsToCents(query.maxPrice);
  if (minCents !== undefined || maxCents !== undefined) {
    where.priceCents = {};
    if (minCents !== undefined) where.priceCents.gte = minCents;
    if (maxCents !== undefined) where.priceCents.lte = maxCents;
  }

  return { where, orderBy: sortToOrderBy(query.sort) };
}

function sortToOrderBy(sort: unknown): Prisma.ProductOrderByWithRelationInput {
  switch (sort) {
    case "price-asc":
      return { priceCents: "asc" };
    case "price-desc":
      return { priceCents: "desc" };
    case "name":
      return { name: "asc" };
    default:
      return { createdAt: "desc" }; // "newest" and anything unknown
  }
}

function asText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

function dollarsToCents(value: unknown): number | undefined {
  const text = asText(value);
  if (text === undefined) return undefined;
  const dollars = Number(text);
  if (!Number.isFinite(dollars) || dollars < 0) return undefined;
  return Math.round(dollars * 100);
}
