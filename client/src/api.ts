import type { CartQuote, Product } from "./types";
import type { CartItem } from "./context/CartContext";

const API_URL = "http://localhost:4000/api";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (res.status === 404) throw new Error("Not found");
  if (!res.ok) throw new Error("Something went wrong. Please try again.");
  return res.json() as Promise<T>;
}

export const getProducts = (params: URLSearchParams) =>
  getJson<Product[]>(`/products?${params.toString()}`);

export const getCategories = () => getJson<string[]>("/products/categories");

export const getProduct = (id: string) => getJson<Product>(`/products/${id}`);

export const getSupportedStates = () => getJson<string[]>("/cart/states");

export async function getCartQuote(items: CartItem[], state: string): Promise<CartQuote> {
  const res = await fetch(`${API_URL}/cart/quote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items, state }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Could not load your cart");
  return data as CartQuote;
}
