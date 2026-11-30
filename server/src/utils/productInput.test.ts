import { describe, it, expect } from "vitest";
import { parseProductInput } from "./productInput";

const valid = {
  name: "Linen Napkins",
  category: "Kitchen",
  price: "12.50",
  stock: "30",
  imageUrl: "https://placehold.co/300x300?text=Napkins",
};

describe("parseProductInput", () => {
  it("accepts a valid product and converts dollars to cents", () => {
    expect(parseProductInput(valid)).toEqual({
      ok: true,
      data: {
        name: "Linen Napkins",
        category: "Kitchen",
        priceCents: 1250,
        stock: 30,
        imageUrl: "https://placehold.co/300x300?text=Napkins",
      },
    });
  });

  it("accepts numbers as well as text", () => {
    expect(parseProductInput({ ...valid, price: 9.99, stock: 0 }).ok).toBe(true);
  });

  it("avoids floating-point mistakes like 19.99 * 100 = 1998.999...", () => {
    const result = parseProductInput({ ...valid, price: "19.99" });
    expect(result.ok && result.data.priceCents).toBe(1999);
  });

  it("rejects a free or negative price", () => {
    expect(parseProductInput({ ...valid, price: "0" }).ok).toBe(false);
    expect(parseProductInput({ ...valid, price: "-5" }).ok).toBe(false);
  });

  it("rejects a price with 3 decimal places", () => {
    expect(parseProductInput({ ...valid, price: "9.999" })).toEqual({
      ok: false,
      errors: ["Price can't have more than 2 decimal places."],
    });
  });

  it("rejects a fractional or negative stock", () => {
    expect(parseProductInput({ ...valid, stock: "2.5" }).ok).toBe(false);
    expect(parseProductInput({ ...valid, stock: "-1" }).ok).toBe(false);
  });

  it("rejects an image link that isn't a web address", () => {
    expect(parseProductInput({ ...valid, imageUrl: "javascript:alert(1)" }).ok).toBe(false);
  });

  it("lists every problem at once", () => {
    const result = parseProductInput({});
    expect(result.ok === false && result.errors).toHaveLength(5);
  });
});
