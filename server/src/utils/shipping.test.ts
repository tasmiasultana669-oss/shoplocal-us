import { describe, it, expect } from "vitest";
import { calculateShipping } from "./shipping";

describe("calculateShipping", () => {
  it("charges $5.99 for standard shipping under $50", () => {
    expect(calculateShipping("standard", 4999)).toBe(599);
  });

  it("makes standard shipping free at exactly $50", () => {
    expect(calculateShipping("standard", 5000)).toBe(0);
  });

  it("makes standard shipping free over $50", () => {
    expect(calculateShipping("standard", 12000)).toBe(0);
  });

  it("always charges $14.99 for express, even over $50", () => {
    expect(calculateShipping("express", 12000)).toBe(1499);
  });

  it("charges nothing for an empty cart", () => {
    expect(calculateShipping("express", 0)).toBe(0);
  });

  it("throws for an unknown shipping method", () => {
    expect(() => calculateShipping("teleport", 1000)).toThrow("Unknown shipping method");
  });
});
