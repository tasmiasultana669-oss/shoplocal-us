import { describe, it, expect } from "vitest";
import { cleanAddress, validateAddress } from "./address";

const valid = {
  fullName: "Tasmia Sultana",
  addressLine1: "285 Jay St",
  city: "Brooklyn",
  state: "NY",
  zip: "11201",
};

describe("validateAddress", () => {
  it("accepts a valid address", () => {
    expect(validateAddress(valid)).toEqual([]);
  });

  it("accepts a ZIP+4 code", () => {
    expect(validateAddress({ ...valid, zip: "11201-1909" })).toEqual([]);
  });

  it("accepts a lowercase state code", () => {
    expect(validateAddress({ ...valid, state: "ny" })).toEqual([]);
  });

  it("rejects a 4-digit ZIP", () => {
    expect(validateAddress({ ...valid, zip: "1120" })).toHaveLength(1);
  });

  it("rejects a ZIP with letters", () => {
    expect(validateAddress({ ...valid, zip: "ABCDE" })).toHaveLength(1);
  });

  it("rejects a state we don't ship to", () => {
    expect(validateAddress({ ...valid, state: "AK" })).toContain("Please choose a state we ship to.");
  });

  it("reports every missing field at once", () => {
    expect(validateAddress({})).toHaveLength(5);
  });
});

describe("cleanAddress", () => {
  it("trims spaces, uppercases the state and drops an empty line 2", () => {
    expect(
      cleanAddress({ ...valid, fullName: "  Tasmia Sultana ", state: "ny", addressLine2: "  " }),
    ).toEqual(valid);
  });
});
