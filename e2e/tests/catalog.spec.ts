import { expect, test } from "../fixtures/test";
import { PRODUCTS } from "../fixtures/data";
import { CatalogPage } from "../pages/CatalogPage";

test.describe("Product catalog", () => {
  test("shows all products with prices and stock", async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto();

    await expect(catalog.cards).toHaveCount(4);
    await expect(catalog.cards.filter({ hasText: PRODUCTS.mug.name })).toContainText(PRODUCTS.mug.price);
    await expect(catalog.cards.filter({ hasText: PRODUCTS.candle.name })).toContainText("Out of stock");
  });

  test("search ignores upper/lower case and is saved in the URL", async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto();

    await catalog.search.fill("MUG");

    await expect(catalog.cards).toHaveCount(1);
    await expect(catalog.cards).toContainText(PRODUCTS.mug.name);
    await expect(page).toHaveURL(/q=MUG/);
  });

  test("filters by category", async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto();

    await catalog.category.selectOption("Home");

    await expect(catalog.cards).toHaveCount(2);
    expect(await catalog.productNames()).toEqual(
      expect.arrayContaining([PRODUCTS.blanket.name, PRODUCTS.candle.name]),
    );
  });

  test("shows a message when no products match, and Clear resets the filters", async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto();

    await catalog.minPrice.fill("100");
    await expect(catalog.noResults).toBeVisible();

    await catalog.clearFilters();
    await expect(catalog.cards).toHaveCount(4);
  });

  test("sorts by price from high to low", async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto();

    await catalog.sort.selectOption("price-desc");

    await expect(catalog.cards.first()).toContainText(PRODUCTS.blanket.name);
    await expect(catalog.cards.last()).toContainText(PRODUCTS.mug.name);
  });

  test("opens a shared link with filters already applied", async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto("?category=Kitchen&sort=price-asc");

    await expect(catalog.category).toHaveValue("Kitchen");
    expect(await catalog.productNames()).toEqual([PRODUCTS.mug.name, PRODUCTS.board.name]);
  });

  test("opens a product page from the catalog", async ({ page }) => {
    const catalog = new CatalogPage(page);
    await catalog.goto();

    await catalog.cards.filter({ hasText: PRODUCTS.board.name }).click();

    await expect(page).toHaveURL(`/products/${PRODUCTS.board.id}`);
    await expect(page.getByRole("heading", { name: PRODUCTS.board.name })).toBeVisible();
  });

  test("a sold-out product can't be added to the cart", async ({ page }) => {
    await page.goto(`/products/${PRODUCTS.candle.id}`);

    await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Add to cart" })).toHaveCount(0);
  });

  test("shows a friendly message for a product that doesn't exist", async ({ page }) => {
    await page.goto("/products/99999");

    await expect(page.getByRole("alert")).toContainText("couldn't find that product");
  });
});
