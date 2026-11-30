import type { CartQuote, Product, User } from "./types";
import type { CartItem } from "./context/CartContext";

const API_URL = "http://localhost:4000/api";

// credentials: "include" sends the login cookie with every request
async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { credentials: "include" });
  if (res.status === 404) throw new Error("Not found");
  if (!res.ok) throw new Error("Something went wrong. Please try again.");
  return res.json() as Promise<T>;
}

async function postJson<T>(path: string, body: unknown, fallbackError: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? fallbackError);
  return data as T;
}

export const getProducts = (params: URLSearchParams) =>
  getJson<Product[]>(`/products?${params.toString()}`);

export const getCategories = () => getJson<string[]>("/products/categories");

export const getProduct = (id: string) => getJson<Product>(`/products/${id}`);

export const getSupportedStates = () => getJson<string[]>("/cart/states");

export const getCartQuote = (items: CartItem[], state: string) =>
  postJson<CartQuote>("/cart/quote", { items, state }, "Could not load your cart");

// ---------- Accounts ----------

export async function getCurrentUser(): Promise<User | null> {
  const res = await fetch(`${API_URL}/auth/me`, { credentials: "include" });
  if (res.status === 401) return null; // not logged in
  if (!res.ok) throw new Error("Could not check your login");
  return res.json() as Promise<User>;
}

export const signup = (name: string, email: string, password: string) =>
  postJson<User>("/auth/signup", { name, email, password }, "Could not create your account");

export const login = (email: string, password: string) =>
  postJson<User>("/auth/login", { email, password }, "Could not log you in");

export const logout = () => postJson<void>("/auth/logout", {}, "Could not log you out");
