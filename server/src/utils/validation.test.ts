import { describe, it, expect } from "vitest";
import { normalizeEmail, validateSignup } from "./validation";

const valid = { name: "Tasmia", email: "tasmia@example.com", password: "shopping123" };

describe("validateSignup", () => {
  it("accepts valid input", () => {
    expect(validateSignup(valid)).toEqual([]);
  });

  it("rejects a missing name", () => {
    expect(validateSignup({ ...valid, name: "" })).toContain("Name must be at least 2 characters.");
  });

  it("rejects a name that is only spaces", () => {
    expect(validateSignup({ ...valid, name: "   " })).toHaveLength(1);
  });

  it("rejects an email without @", () => {
    expect(validateSignup({ ...valid, email: "tasmia.example.com" })).toContain(
      "Please enter a valid email address.",
    );
  });

  it("rejects an email without a domain ending", () => {
    expect(validateSignup({ ...valid, email: "tasmia@example" })).toHaveLength(1);
  });

  it("rejects a password shorter than 8 characters", () => {
    expect(validateSignup({ ...valid, password: "abc123" })).toContain(
      "Password must be at least 8 characters.",
    );
  });

  it("rejects a password with no number", () => {
    expect(validateSignup({ ...valid, password: "onlyletters" })).toContain(
      "Password must include at least one letter and one number.",
    );
  });

  it("rejects a password longer than 72 characters", () => {
    expect(validateSignup({ ...valid, password: "a1".repeat(40) })).toContain(
      "Password must be 72 characters or fewer.",
    );
  });

  it("rejects values that are not text", () => {
    expect(validateSignup({ name: 123, email: null, password: undefined })).toHaveLength(3);
  });
});

describe("normalizeEmail", () => {
  it("trims spaces and lowercases", () => {
    expect(normalizeEmail("  Tasmia@Example.COM ")).toBe("tasmia@example.com");
  });
});
