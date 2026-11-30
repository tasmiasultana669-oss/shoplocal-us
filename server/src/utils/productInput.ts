export interface ProductData {
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  imageUrl: string;
}

// Checks the admin's product form. Price comes in as dollars (e.g. "14.99")
// and is stored as cents (1499). Returns the clean data, or a list of problems.
export function parseProductInput(input: Record<string, unknown>):
  | { ok: true; data: ProductData }
  | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  const name = text(input.name);
  if (name.length < 2 || name.length > 80) errors.push("Name must be 2–80 characters.");

  const category = text(input.category);
  if (category.length < 2 || category.length > 40) errors.push("Category must be 2–40 characters.");

  const price = Number(input.price);
  const priceCents = Math.round(price * 100);
  if (input.price === "" || input.price === undefined || !Number.isFinite(price) || price <= 0) {
    errors.push("Price must be more than $0.");
  } else if (price > 10000) {
    errors.push("Price must be $10,000 or less.");
  } else if (Math.abs(price * 100 - priceCents) > 1e-6) {
    errors.push("Price can't have more than 2 decimal places.");
  }

  const stock = Number(input.stock);
  if (input.stock === "" || input.stock === undefined || !Number.isInteger(stock) || stock < 0 || stock > 9999) {
    errors.push("Stock must be a whole number from 0 to 9999.");
  }

  const imageUrl = text(input.imageUrl);
  if (!/^https?:\/\/\S+$/.test(imageUrl)) errors.push("Image URL must start with http:// or https://");

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, data: { name, category, priceCents, stock, imageUrl } };
}
