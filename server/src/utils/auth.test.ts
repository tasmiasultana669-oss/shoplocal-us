import { beforeAll, describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import { createToken, hashPassword, readToken, verifyPassword } from "./auth";

beforeAll(() => {
  process.env.JWT_SECRET = "test-secret-for-unit-tests";
});

describe("password hashing", () => {
  it("never stores the plain password", async () => {
    const hash = await hashPassword("shopping123");
    expect(hash).not.toContain("shopping123");
  });

  it("accepts the correct password", async () => {
    const hash = await hashPassword("shopping123");
    expect(await verifyPassword("shopping123", hash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("shopping123");
    expect(await verifyPassword("Shopping123", hash)).toBe(false);
  });
});

describe("login tokens", () => {
  it("reads back the user id it was created with", () => {
    expect(readToken(createToken(42))).toBe(42);
  });

  it("returns null when there is no token", () => {
    expect(readToken(undefined)).toBeNull();
  });

  it("rejects a token signed with a different secret", () => {
    const fake = jwt.sign({ sub: "1" }, "attacker-secret");
    expect(readToken(fake)).toBeNull();
  });

  it("rejects an expired token", () => {
    const expired = jwt.sign({ sub: "1" }, "test-secret-for-unit-tests", { expiresIn: -10 });
    expect(readToken(expired)).toBeNull();
  });

  it("rejects random text", () => {
    expect(readToken("not-a-real-token")).toBeNull();
  });
});
