import { expect, test } from "../fixtures/test";
import { uniqueEmail } from "../fixtures/data";
import { LoginPage, SignupPage } from "../pages/AuthPages";

test.describe("Accounts and login", () => {
  test("sign-up shows clear errors for bad input", async ({ page }) => {
    const signup = new SignupPage(page);
    await signup.goto();

    await signup.signUp("Test Shopper", "not-an-email", "shopping123");
    await expect(signup.error).toContainText("valid email");

    await signup.signUp("Test Shopper", uniqueEmail(), "short1");
    await expect(signup.error).toContainText("at least 8 characters");

    await signup.signUp("Test Shopper", uniqueEmail(), "onlyletters");
    await expect(signup.error).toContainText("one letter and one number");
  });

  test("a new shopper can sign up and is logged in straight away", async ({ page }) => {
    const signup = new SignupPage(page);
    await signup.goto();

    await signup.signUp("Maya Lee", uniqueEmail(), "shopping123");

    await expect(page.getByTestId("account-link")).toHaveText("Hi, Maya");
  });

  test("the same email can't be used twice", async ({ page, customer, customerPage }) => {
    await customerPage.context().clearCookies(); // log out
    const signup = new SignupPage(page);
    await signup.goto();

    await signup.signUp("Someone Else", customer.email, "shopping123");

    await expect(signup.error).toContainText("already exists");
  });

  test("a wrong password shows a message that doesn't reveal which part was wrong", async ({ page, customer, customerPage }) => {
    await customerPage.context().clearCookies();
    const login = new LoginPage(page);
    await login.goto();

    await login.logIn(customer.email, "wrongpass1");
    await expect(login.error).toHaveText("Invalid email or password.");

    await login.logIn(uniqueEmail("nobody"), "wrongpass1");
    await expect(login.error).toHaveText("Invalid email or password.");
  });

  test("logging in works with any capitalization of the email", async ({ page, customer, customerPage }) => {
    await customerPage.context().clearCookies();
    const login = new LoginPage(page);
    await login.goto();

    await login.logIn(customer.email.toUpperCase(), customer.password);

    await expect(page.getByTestId("account-link")).toBeVisible();
  });

  test("the account page requires login and returns you there afterwards", async ({ page, customer, customerPage }) => {
    await customerPage.context().clearCookies();
    await page.goto("/account");
    await expect(page).toHaveURL("/login");

    await new LoginPage(page).logIn(customer.email, customer.password);

    await expect(page).toHaveURL("/account");
    await expect(page.getByTestId("account-details")).toContainText(customer.email);
  });

  test("stays logged in after a refresh, and logs out", async ({ customerPage: page }) => {
    await page.goto("/account");
    await page.reload();
    await expect(page.getByTestId("account-details")).toBeVisible();

    await page.getByRole("button", { name: "Log out" }).click();

    await expect(page.getByTestId("login-link")).toBeVisible();
  });

  test("the login cookie can't be read by page JavaScript (httpOnly)", async ({ customerPage: page }) => {
    await page.goto("/");

    const cookies = await page.context().cookies();
    expect(cookies.find((c) => c.name === "shoplocal_token")?.httpOnly).toBe(true);
    expect(await page.evaluate(() => document.cookie)).not.toContain("shoplocal_token");
  });
});
