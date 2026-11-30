import type { Locator, Page } from "@playwright/test";

export class ProductPage {
  readonly details: Locator;
  readonly quantity: Locator;
  readonly addToCart: Locator;
  readonly cartCount: Locator;

  constructor(private page: Page) {
    this.details = page.getByTestId("product-detail");
    this.quantity = page.getByTestId("quantity-select");
    this.addToCart = page.getByRole("button", { name: "Add to cart" });
    this.cartCount = page.getByTestId("cart-count");
  }

  async goto(productId: number) {
    await this.page.goto(`/products/${productId}`);
  }

  async add(productId: number, quantity = 1) {
    await this.goto(productId);
    if (quantity > 1) await this.quantity.selectOption(String(quantity));
    await this.addToCart.click();
    await this.page.getByRole("status").filter({ hasText: "Added to cart" }).waitFor();
  }
}
