import { SUPPORTED_STATES } from "./tax";

export interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zip: string;
}

const ZIP_PATTERN = /^\d{5}(-\d{4})?$/; // 11201 or 11201-1234

// Returns a list of problems. An empty list means the address is valid.
export function validateAddress(input: Partial<Record<keyof ShippingAddress, unknown>>): string[] {
  const errors: string[] = [];
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  if (text(input.fullName).length < 2) errors.push("Please enter the recipient's full name.");
  if (text(input.addressLine1).length < 3) errors.push("Please enter a street address.");
  if (text(input.city).length < 2) errors.push("Please enter a city.");
  if (!SUPPORTED_STATES.includes(text(input.state).toUpperCase())) {
    errors.push("Please choose a state we ship to.");
  }
  if (!ZIP_PATTERN.test(text(input.zip))) {
    errors.push("Please enter a 5-digit ZIP code (for example 11201).");
  }
  return errors;
}

export function cleanAddress(input: ShippingAddress): ShippingAddress {
  const line2 = input.addressLine2?.trim();
  return {
    fullName: input.fullName.trim(),
    addressLine1: input.addressLine1.trim(),
    ...(line2 ? { addressLine2: line2 } : {}),
    city: input.city.trim(),
    state: input.state.trim().toUpperCase(),
    zip: input.zip.trim(),
  };
}
