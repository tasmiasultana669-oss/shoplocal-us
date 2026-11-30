import { expect, test } from "../fixtures/test";
import { PRODUCTS } from "../fixtures/data";
import { CartPage } from "../pages/CartPage";
import { ProductPage } from "../pages/ProductPage";

test.describe("Shopping cart", () => {
  test("an empty cart says so", async ({ page }) => {
    const cart = new CartPage(page);
    await cart.goto();

    await expect(cart.empty).toBeVisible();
  });

  test("adding items updates the cart badge and subtotal", async ({ page }) => {
    const product = new ProductPage(page);
    await product.add(PRODUCTS.mug.id, 2);
    await product.add(PRODUCTS.blanket.id);

    await expect(product.cartCount).toHaveText("3");

    const cart = new CartPage(page);
    await cart.goto();
    await expect(cart.lines).toHaveCount(2);
    await expect(cart.subtotal).toHaveText("$69.97"); // 2 × $14.99 + $39.99
  });

  test("adds sales tax for the chosen state", async ({ page }) => {
    await new ProductPage(page).add(PRODUCTS.blanket.id);
    const cart = new CartPage(page);
    await cart.goto();

    await expect(cart.tax).toHaveText("Choose a state");

    await cart.state.selectOption("NY"); // 4%
    await expect(cart.tax).toHaveText("$1.60");
    await expect(cart.total).toHaveText("$41.59");

    await cart.state.selectOption("OR"); // no sales tax
    await expect(cart.tax).toHaveText("$0.00");
  });

  test("the + and − buttons change quantities, and Remove deletes a line", async ({ page }) => {
    const product = new ProductPage(page);
    await product.add(PRODUCTS.mug.id);
    await product.add(PRODUCTS.board.id);
    const cart = new CartPage(page);
    await cart.goto();

    await cart.line(PRODUCTS.mug.name).getByRole("button", { name: "Increase quantity" }).click();
    await expect(cart.line(PRODUCTS.mug.name).getByTestId("line-quantity")).toHaveText("2");

    await cart.line(PRODUCTS.mug.name).getByRole("button", { name: "Decrease quantity" }).click();
    await expect(cart.line(PRODUCTS.mug.name).getByTestId("line-quantity")).toHaveText("1");

    await cart.line(PRODUCTS.board.name).getByRole("button", { name: "Remove" }).click();
    await expect(cart.lines).toHaveCount(1);
  });

  test("the cart is still there after refreshing the page", async ({ page }) => {
    const product = new ProductPage(page);
    await product.add(PRODUCTS.mug.id, 3);

    await page.reload();

    await expect(product.cartCount).toHaveText("3");
  });

  test("never allows more than the available stock", async ({ page }) => {
    // Pretend the shopper's saved cart asks for far more than we have
    await page.goto("/");
    await page.evaluate((id) => {
      localStorage.setItem("shoplocal-cart", JSON.stringify([{ productId: id, quantity: 99 }]));
    }, PRODUCTS.blanket.id);

    const cart = new CartPage(page);
    await cart.goto();

    await expect(page.getByRole("status").first()).toContainText(`Only ${PRODUCTS.blanket.stock}`);
    await expect(cart.line(PRODUCTS.blanket.name).getByRole("button", { name: "Increase quantity" })).toBeDisabled();
  });
});
