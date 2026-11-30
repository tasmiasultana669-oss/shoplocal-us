import { expect, test } from "../fixtures/test";
import { API_URL, BROOKLYN, PRODUCTS } from "../fixtures/data";
import { CartPage } from "../pages/CartPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import { ProductPage } from "../pages/ProductPage";
import { LoginPage } from "../pages/AuthPages";

test.describe("Checkout", () => {
  test("asks a logged-out shopper to log in, then returns to checkout", async ({ page, customer, customerPage }) => {
    await customerPage.context().clearCookies();
    await new ProductPage(page).add(PRODUCTS.mug.id);
    const cart = new CartPage(page);
    await cart.goto();

    await cart.checkout.click();
    await expect(page).toHaveURL("/login");
    await new LoginPage(page).logIn(customer.email, customer.password);

    await expect(page).toHaveURL("/checkout");
  });

  test("rejects an invalid ZIP code", async ({ customerPage: page }) => {
    await new ProductPage(page).add(PRODUCTS.mug.id);
    const checkout = new CheckoutPage(page);
    await checkout.goto();

    await checkout.fillAddress({ ...BROOKLYN, zip: "112" });
    await checkout.placeOrder.click();

    await expect(checkout.error).toContainText("5-digit ZIP");
  });

  test("charges $5.99 standard shipping under $50 and is free from $50", async ({ customerPage: page }) => {
    const product = new ProductPage(page);
    await product.add(PRODUCTS.mug.id, 2); // $29.98
    const checkout = new CheckoutPage(page);
    await checkout.goto();
    await checkout.fillAddress(BROOKLYN);

    await expect(checkout.shipping).toHaveText("$5.99");
    await expect(checkout.tax).toHaveText("$1.20");
    await expect(checkout.total).toHaveText("$37.17");

    await product.add(PRODUCTS.blanket.id); // now $69.97
    await checkout.goto();
    await checkout.fillAddress(BROOKLYN);
    await expect(checkout.shipping).toHaveText("FREE");
  });

  test("express shipping is always $14.99", async ({ customerPage: page }) => {
    await new ProductPage(page).add(PRODUCTS.blanket.id, 2); // $79.98
    const checkout = new CheckoutPage(page);
    await checkout.goto();
    await checkout.fillAddress(BROOKLYN);

    await checkout.chooseShipping("express");

    await expect(checkout.shipping).toHaveText("$14.99");
  });

  test("placing an order confirms it, empties the cart and lowers stock", async ({ customerPage: page }) => {
    const stockBefore = (await (await page.request.get(`${API_URL}/products/${PRODUCTS.board.id}`)).json()).stock;
    const product = new ProductPage(page);
    await product.add(PRODUCTS.board.id, 2);
    const checkout = new CheckoutPage(page);
    await checkout.goto();
    await checkout.fillAddress(BROOKLYN);

    await checkout.placeOrder.click();

    await expect(page.getByRole("heading", { name: "Thank you for your order!" })).toBeVisible();
    // $49.98 items + $5.99 shipping (under $50) + $2.00 NY tax (4% of $49.98)
    await expect(page.getByTestId("order-total")).toHaveText("$57.97");
    await expect(product.cartCount).toHaveText("0");

    const stockAfter = (await (await page.request.get(`${API_URL}/products/${PRODUCTS.board.id}`)).json()).stock;
    expect(stockAfter).toBe(stockBefore - 2);

    await page.goto("/account");
    await expect(page.getByTestId("order-list").locator("li")).toHaveCount(1);
    await expect(page.getByTestId("order-list")).toContainText("Paid");
  });
});
