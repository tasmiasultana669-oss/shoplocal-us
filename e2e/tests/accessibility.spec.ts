import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "../fixtures/test";
import { PRODUCTS } from "../fixtures/data";
import { ProductPage } from "../pages/ProductPage";

// Automated accessibility checks (WCAG 2.1 A and AA) with axe-core.
// They catch problems like missing labels, missing alt text and low contrast.
const pages = [
  { name: "catalog", path: "/" },
  { name: "product page", path: `/products/${PRODUCTS.mug.id}` },
  { name: "login", path: "/login" },
  { name: "sign-up", path: "/signup" },
];

async function expectNoViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.length} element(s)`);
  expect(summary, summary.join("\n")).toEqual([]);
}

test.describe("Accessibility", () => {
  for (const { name, path } of pages) {
    test(`the ${name} has no WCAG A/AA violations`, async ({ page }) => {
      await page.goto(path);
      await page.locator("main").waitFor();
      await page.waitForLoadState("networkidle");
      await expectNoViolations(page);
    });
  }

  test("the cart has no WCAG A/AA violations", async ({ page }) => {
    await new ProductPage(page).add(PRODUCTS.mug.id);
    await page.goto("/cart");
    await page.getByTestId("cart-line").waitFor();
    await expectNoViolations(page);
  });

  test("checkout has no WCAG A/AA violations", async ({ customerPage: page }) => {
    await new ProductPage(page).add(PRODUCTS.mug.id);
    await page.goto("/checkout");
    await page.getByTestId("total").waitFor();
    await expectNoViolations(page);
  });
});
