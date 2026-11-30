import type { Locator, Page } from "@playwright/test";

export interface ProductFields {
  name: string;
  category: string;
  price: string;
  stock: string;
  imageUrl: string;
}

export class AdminProductsPage {
  readonly table: Locator;

  constructor(private page: Page) {
    this.table = page.getByTestId("admin-products");
  }

  async goto() {
    await this.page.goto("/admin/products");
  }

  row(productName: string) {
    return this.table.locator("tr", { hasText: productName });
  }

  async addProduct(fields: ProductFields) {
    await this.page.getByTestId("add-product").click();
    await this.fillForm(fields);
    await this.page.getByTestId("save-product").click();
  }

  async fillForm(fields: Partial<ProductFields>) {
    if (fields.name !== undefined) await this.page.getByTestId("product-name").fill(fields.name);
    if (fields.category !== undefined) await this.page.getByTestId("product-category").fill(fields.category);
    if (fields.price !== undefined) await this.page.getByTestId("product-price").fill(fields.price);
    if (fields.stock !== undefined) await this.page.getByTestId("product-stock").fill(fields.stock);
    if (fields.imageUrl !== undefined) await this.page.getByTestId("product-image").fill(fields.imageUrl);
  }
}

export class AdminOrdersPage {
  readonly rows: Locator;

  constructor(private page: Page) {
    this.rows = page.getByTestId("admin-order-row");
  }

  async goto() {
    await this.page.goto("/admin/orders");
  }

  row(customerEmail: string) {
    return this.rows.filter({ hasText: customerEmail });
  }
}
