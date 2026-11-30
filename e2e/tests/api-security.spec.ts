import { expect, test } from "@playwright/test";
import { API_URL, BROOKLYN, PRODUCTS, uniqueEmail } from "../fixtures/data";

// API-level tests: they talk to the backend directly (no browser), the way an
// attacker could, to prove the server enforces the rules on its own.
test.describe("API security", () => {
  test("ignores prices sent by the browser and uses database prices", async ({ request }) => {
    const res = await request.post(`${API_URL}/cart/quote`, {
      data: { items: [{ productId: PRODUCTS.mug.id, quantity: 1, priceCents: 1 }] },
    });

    expect(res.ok()).toBe(true);
    expect((await res.json()).subtotalCents).toBe(1499);
  });

  test("rejects invalid quantities", async ({ request }) => {
    for (const quantity of [0, -1, 1.5, 1000]) {
      const res = await request.post(`${API_URL}/cart/quote`, {
        data: { items: [{ productId: PRODUCTS.mug.id, quantity }] },
      });
      expect(res.status(), `quantity ${quantity}`).toBe(400);
    }
  });

  test("orders require login", async ({ request }) => {
    const res = await request.post(`${API_URL}/orders/checkout`, {
      data: { items: [{ productId: PRODUCTS.mug.id, quantity: 1 }], address: BROOKLYN, shippingMethod: "standard" },
    });
    expect(res.status()).toBe(401);
  });

  test("a shopper can't see someone else's order", async ({ playwright }) => {
    const alice = await playwright.request.newContext();
    const bob = await playwright.request.newContext();
    await alice.post(`${API_URL}/auth/signup`, { data: { name: "Alice", email: uniqueEmail("alice"), password: "shopping123" } });
    await bob.post(`${API_URL}/auth/signup`, { data: { name: "Bob", email: uniqueEmail("bob"), password: "shopping123" } });
    const order = await alice.post(`${API_URL}/orders/checkout`, {
      data: { items: [{ productId: PRODUCTS.mug.id, quantity: 1 }], address: BROOKLYN, shippingMethod: "standard" },
    });
    const { orderId } = await order.json();

    expect((await alice.get(`${API_URL}/orders/${orderId}`)).status()).toBe(200);
    expect((await bob.get(`${API_URL}/orders/${orderId}`)).status()).toBe(404);

    await alice.dispose();
    await bob.dispose();
  });

  test("a forged login cookie is rejected", async ({ request }) => {
    const res = await request.get(`${API_URL}/auth/me`, { headers: { Cookie: "shoplocal_token=forged.token.value" } });
    expect(res.status()).toBe(401);
  });

  test("the password hash is never sent to the browser", async ({ request }) => {
    const res = await request.post(`${API_URL}/auth/signup`, {
      data: { name: "Hash Check", email: uniqueEmail(), password: "shopping123" },
    });
    expect(JSON.stringify(await res.json())).not.toContain("passwordHash");
  });

  test("bad product ids return 400 and unknown ones return 404", async ({ request }) => {
    expect((await request.get(`${API_URL}/products/abc`)).status()).toBe(400);
    expect((await request.get(`${API_URL}/products/99999`)).status()).toBe(404);
  });
});
