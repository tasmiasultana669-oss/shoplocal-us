import type { Locator, Page } from "@playwright/test";

export interface Address {
  fullName?: string;
  addressLine1: string;
  city: string;
  state: string;
  zip: string;
}

export class CheckoutPage {
  readonly shipping: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly placeOrder: Locator;
  readonly error: Locator;

  constructor(private page: Page) {
    this.shipping = page.getByTestId("shipping");
    this.tax = page.getByTestId("tax");
    this.total = page.getByTestId("total");
    this.placeOrder = page.getByTestId("place-order");
    this.error = page.getByTestId("checkout-error");
  }

  async goto() {
    await this.page.goto("/checkout");
  }

  async fillAddress(address: Address) {
    if (address.fullName) await this.page.getByTestId("full-name").fill(address.fullName);
    await this.page.getByTestId("address-line1").fill(address.addressLine1);
    await this.page.getByTestId("city").fill(address.city);
    await this.page.getByTestId("state-select").selectOption(address.state);
    await this.page.getByTestId("zip").fill(address.zip);
  }

  async chooseShipping(method: "standard" | "express") {
    await this.page.getByTestId(`shipping-${method}`).check();
  }
}
