import type { Locator, Page } from "@playwright/test";

// Page Object: everything a test needs to use the product catalog,
// so tests read like steps ("search for mug") instead of selectors.
export class CatalogPage {
  readonly cards: Locator;
  readonly search: Locator;
  readonly category: Locator;
  readonly minPrice: Locator;
  readonly maxPrice: Locator;
  readonly sort: Locator;
  readonly noResults: Locator;

  constructor(private page: Page) {
    this.cards = page.getByTestId("product-card");
    this.search = page.getByTestId("search-input");
    this.category = page.getByTestId("category-select");
    this.minPrice = page.getByTestId("min-price");
    this.maxPrice = page.getByTestId("max-price");
    this.sort = page.getByTestId("sort-select");
    this.noResults = page.getByTestId("no-results");
  }

  async goto(query = "") {
    await this.page.goto(`/${query}`);
  }

  productNames() {
    return this.cards.locator("h2").allInnerTexts();
  }

  async clearFilters() {
    await this.page.getByRole("button", { name: "Clear" }).click();
  }
}
