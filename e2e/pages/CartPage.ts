import type { Locator, Page } from "@playwright/test";

export class CartPage {
  readonly lines: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly state: Locator;
  readonly empty: Locator;
  readonly checkout: Locator;

  constructor(private page: Page) {
    this.lines = page.getByTestId("cart-line");
    this.subtotal = page.getByTestId("subtotal");
    this.tax = page.getByTestId("tax");
    this.total = page.getByTestId("total");
    this.state = page.getByTestId("state-select");
    this.empty = page.getByTestId("empty-cart");
    this.checkout = page.getByTestId("checkout-button");
  }

  async goto() {
    await this.page.goto("/cart");
  }

  line(productName: string) {
    return this.lines.filter({ hasText: productName });
  }
}
