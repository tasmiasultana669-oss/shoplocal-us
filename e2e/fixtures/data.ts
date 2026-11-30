// The test copy of the API (see playwright.config.ts)
export const API_URL = "http://localhost:4100/api";

// Known data created by the test database reset (server/prisma/resetTestDb.ts)
export const PRODUCTS = {
  mug: { id: 1, name: "Ceramic Coffee Mug", price: "$14.99", stock: 25 },
  blanket: { id: 2, name: "Cotton Throw Blanket", price: "$39.99", stock: 10 },
  candle: { id: 3, name: "Scented Soy Candle", price: "$18.99", stock: 0 },
  board: { id: 4, name: "Bamboo Cutting Board", price: "$24.99", stock: 15 },
};

export const ADMIN = { email: "admin@shoplocal.test", password: "AdminPass123", name: "Test Admin" };

export const BROOKLYN = {
  fullName: "Test Shopper",
  addressLine1: "285 Jay St",
  city: "Brooklyn",
  state: "NY",
  zip: "11201",
};

export function uniqueEmail(prefix = "shopper") {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@shoplocal.test`;
}
