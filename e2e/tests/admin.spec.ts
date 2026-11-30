import { expect, test } from "../fixtures/test";
import { API_URL, BROOKLYN, PRODUCTS } from "../fixtures/data";
import { AdminOrdersPage, AdminProductsPage } from "../pages/AdminPages";
import { CatalogPage } from "../pages/CatalogPage";

const napkins = {
  name: `Linen Napkins ${Date.now()}`,
  category: "Kitchen",
  price: "12.50",
  stock: "3",
  imageUrl: "https://placehold.co/300x300?text=Napkins",
};

test.describe("Admin panel", () => {
  test("customers can't open admin pages or call admin APIs", async ({ customerPage: page }) => {
    await page.goto("/admin");
    await expect(page.getByTestId("no-access")).toBeVisible();
    await expect(page.getByTestId("admin-link")).toHaveCount(0);

    const res = await page.request.get(`${API_URL}/admin/orders`);
    expect(res.status()).toBe(403);
  });

  test("shows the dashboard with low-stock products", async ({ adminPage: page }) => {
    await page.goto("/");
    await page.getByTestId("admin-link").click();

    await expect(page.getByTestId("low-stock")).toContainText(PRODUCTS.candle.name);
  });

  test("the product form explains what's wrong", async ({ adminPage: page }) => {
    const products = new AdminProductsPage(page);
    await products.goto();
    await page.getByTestId("add-product").click();

    await products.fillForm({ ...napkins, price: "9.999" });
    await page.getByTestId("save-product").click();

    await expect(page.getByTestId("form-error")).toContainText("2 decimal places");
  });

  test("an admin can add, edit and archive a product, and shoppers see the changes", async ({ adminPage: page, browser }) => {
    const products = new AdminProductsPage(page);
    await products.goto();

    await products.addProduct(napkins);
    await expect(products.row(napkins.name)).toContainText("$12.50");

    await products.row(napkins.name).getByRole("link", { name: "Edit" }).click();
    await products.fillForm({ price: "14.99" });
    await page.getByTestId("save-product").click();
    await expect(products.row(napkins.name)).toContainText("$14.99");

    // A shopper (separate browser session) sees the new product and price
    const shopper = await browser.newPage();
    const catalog = new CatalogPage(shopper);
    await catalog.goto(`?q=${encodeURIComponent(napkins.name)}`);
    await expect(catalog.cards).toContainText("$14.99");

    await products.row(napkins.name).getByRole("button", { name: "Archive" }).click();
    await expect(products.row(napkins.name)).toContainText("Archived");

    await shopper.reload();
    await expect(catalog.noResults).toBeVisible();
    await shopper.close();
  });

  test("an admin ships and delivers an order, and the customer sees each update", async ({ adminPage: page, browser }) => {
    // A customer places an order (through the API, to keep this test focused on the admin side)
    const customer = await browser.newContext();
    const email = `buyer-${Date.now()}@shoplocal.test`;
    await customer.request.post(`${API_URL}/auth/signup`, {
      data: { name: "Buyer", email, password: "shopping123" },
    });
    const orderRes = await customer.request.post(`${API_URL}/orders/checkout`, {
      data: { items: [{ productId: PRODUCTS.mug.id, quantity: 1 }], address: BROOKLYN, shippingMethod: "standard" },
    });
    expect(orderRes.status()).toBe(201);
    const { orderId } = await orderRes.json();

    const orders = new AdminOrdersPage(page);
    await orders.goto();
    const row = orders.row(email);
    await expect(row.getByTestId("order-status")).toHaveText("Paid");

    await row.getByRole("button", { name: "Mark shipped" }).click();
    await expect(row.getByTestId("order-status")).toHaveText("Shipped");
    await expect(row.getByRole("button", { name: "Cancel order" })).toHaveCount(0);

    const customerPage = await customer.newPage();
    await customerPage.goto(`/orders/${orderId}`);
    await expect(customerPage.getByTestId("order-status")).toContainText("on its way");

    await row.getByRole("button", { name: "Mark delivered" }).click();
    await expect(row.getByTestId("order-status")).toHaveText("Delivered");
    await customer.close();
  });

  test("canceling a paid order puts the items back in stock", async ({ adminPage: page, browser }) => {
    const stock = async () =>
      (await (await page.request.get(`${API_URL}/admin/products/${PRODUCTS.blanket.id}`)).json()).stock;
    const before = await stock();

    const customer = await browser.newContext();
    const email = `cancel-${Date.now()}@shoplocal.test`;
    await customer.request.post(`${API_URL}/auth/signup`, { data: { name: "Buyer", email, password: "shopping123" } });
    await customer.request.post(`${API_URL}/orders/checkout`, {
      data: { items: [{ productId: PRODUCTS.blanket.id, quantity: 2 }], address: BROOKLYN, shippingMethod: "standard" },
    });
    expect(await stock()).toBe(before - 2);

    const orders = new AdminOrdersPage(page);
    await orders.goto();
    page.once("dialog", (dialog) => dialog.accept()); // "Are you sure?" popup
    await orders.row(email).getByRole("button", { name: "Cancel order" }).click();
    await expect(orders.row(email).getByTestId("order-status")).toHaveText("Canceled");

    expect(await stock()).toBe(before);
    await customer.close();
  });
});
