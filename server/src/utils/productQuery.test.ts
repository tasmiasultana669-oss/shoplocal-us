import { describe, it, expect } from "vitest";
import { buildProductQuery } from "./productQuery";

describe("buildProductQuery", () => {
  it("returns no filters and newest-first by default", () => {
    expect(buildProductQuery({})).toEqual({
      where: {},
      orderBy: { createdAt: "desc" },
    });
  });

  it("searches names without caring about upper/lower case", () => {
    const { where } = buildProductQuery({ q: "  Mug " });
    expect(where.name).toEqual({ contains: "Mug", mode: "insensitive" });
  });

  it("ignores an empty search box", () => {
    expect(buildProductQuery({ q: "   " }).where).toEqual({});
  });

  it("filters by category", () => {
    expect(buildProductQuery({ category: "Kitchen" }).where).toEqual({ category: "Kitchen" });
  });

  it("converts dollar prices to cents", () => {
    const { where } = buildProductQuery({ minPrice: "10", maxPrice: "25.50" });
    expect(where.priceCents).toEqual({ gte: 1000, lte: 2550 });
  });

  it("supports only a minimum price", () => {
    expect(buildProductQuery({ minPrice: "20" }).where.priceCents).toEqual({ gte: 2000 });
  });

  it("ignores invalid or negative prices", () => {
    expect(buildProductQuery({ minPrice: "abc", maxPrice: "-5" }).where).toEqual({});
  });

  it("sorts by price low to high", () => {
    expect(buildProductQuery({ sort: "price-asc" }).orderBy).toEqual({ priceCents: "asc" });
  });

  it("sorts by price high to low", () => {
    expect(buildProductQuery({ sort: "price-desc" }).orderBy).toEqual({ priceCents: "desc" });
  });

  it("sorts by name", () => {
    expect(buildProductQuery({ sort: "name" }).orderBy).toEqual({ name: "asc" });
  });

  it("falls back to newest for an unknown sort", () => {
    expect(buildProductQuery({ sort: "hacker" }).orderBy).toEqual({ createdAt: "desc" });
  });
});
