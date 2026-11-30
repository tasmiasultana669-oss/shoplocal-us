import { test as base, expect, type Page } from "@playwright/test";
import { ADMIN, API_URL, uniqueEmail } from "./data";

interface Shopper {
  name: string;
  email: string;
  password: string;
}

// Custom fixtures: "customerPage" is a browser page already logged in as a
// brand-new customer; "adminPage" is logged in as the store admin.
// Logging in through the API (not the form) keeps tests fast and focused.
export const test = base.extend<{ customerPage: Page; customer: Shopper; adminPage: Page }>({
  customer: async ({}, use) => {
    await use({ name: "Test Shopper", email: uniqueEmail(), password: "shopping123" });
  },

  customerPage: async ({ page, customer }, use) => {
    const res = await page.request.post(`${API_URL}/auth/signup`, { data: customer });
    expect(res.status()).toBe(201);
    await use(page);
  },

  adminPage: async ({ page }, use) => {
    const res = await page.request.post(`${API_URL}/auth/login`, {
      data: { email: ADMIN.email, password: ADMIN.password },
    });
    expect(res.ok()).toBe(true);
    await use(page);
  },
});

export { expect };
