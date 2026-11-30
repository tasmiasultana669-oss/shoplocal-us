import type { Locator, Page } from "@playwright/test";

export class SignupPage {
  readonly error: Locator;

  constructor(private page: Page) {
    this.error = page.getByTestId("form-error");
  }

  async goto() {
    await this.page.goto("/signup");
  }

  async signUp(name: string, email: string, password: string) {
    await this.page.getByTestId("name-input").fill(name);
    await this.page.getByTestId("email-input").fill(email);
    await this.page.getByTestId("password-input").fill(password);
    await this.page.getByTestId("signup-submit").click();
  }
}

export class LoginPage {
  readonly error: Locator;

  constructor(private page: Page) {
    this.error = page.getByTestId("form-error");
  }

  async goto() {
    await this.page.goto("/login");
  }

  async logIn(email: string, password: string) {
    await this.page.getByTestId("email-input").fill(email);
    await this.page.getByTestId("password-input").fill(password);
    await this.page.getByTestId("login-submit").click();
  }
}
