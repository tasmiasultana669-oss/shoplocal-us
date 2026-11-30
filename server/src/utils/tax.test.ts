import { describe, it, expect } from "vitest";
import { calculateSalesTax } from "./tax";

describe("calculateSalesTax", () => {
  it("applies New York state tax", () => {
    expect(calculateSalesTax(10000, "NY")).toBe(400); // $100 -> $4.00
  });

  it("returns 0 for tax-free states", () => {
    expect(calculateSalesTax(10000, "DE")).toBe(0);
  });

  it("accepts lowercase state codes", () => {
    expect(calculateSalesTax(10000, "ca")).toBe(725);
  });

  it("rounds to the nearest cent", () => {
    expect(calculateSalesTax(999, "NJ")).toBe(66); // 66.18 -> 66
  });

  it("returns 0 for an empty cart", () => {
    expect(calculateSalesTax(0, "TX")).toBe(0);
  });

  it("throws for an unsupported state", () => {
    expect(() => calculateSalesTax(1000, "XX")).toThrow("Unsupported state");
  });

  it("throws for a negative subtotal", () => {
    expect(() => calculateSalesTax(-100, "NY")).toThrow();
  });
});