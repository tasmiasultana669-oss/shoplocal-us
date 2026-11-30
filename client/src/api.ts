import type {
  CartQuote,
  Order,
  Product,
  ShippingAddress,
  ShippingMethod,
  User,
} from "./types";
import type { CartItem } from "./context/CartContext";

const API_URL = "http://localhost:4000/api";

// credentials: "include" sends the login cookie with every request
async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { credentials: "include" });
  if (res.status === 404) throw new Error("Not found");
  if (!res.ok) throw new Error("Something went wrong. Please try again.");
  return res.json() as Promise<T>;
}

// An error that also carries the server's list of problems (for example, stock changes)
export class ApiError extends Error {
  problems: string[];
  constructor(message: string, problems: string[] = []) {
    super(message);
    this.problems = problems;
  }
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
  if (!res.ok) throw new ApiError(data.error ?? fallbackError, data.problems ?? []);
  return data as T;
}

export const getProducts = (params: URLSearchParams) =>
  getJson<Product[]>(`/products?${params.toString()}`);

export const getCategories = () => getJson<string[]>("/products/categories");

export const getProduct = (id: string) => getJson<Product>(`/products/${id}`);

export const getSupportedStates = () => getJson<string[]>("/cart/states");

export const getCartQuote = (items: CartItem[], state: string, shippingMethod = "") =>
  postJson<CartQuote>("/cart/quote", { items, state, shippingMethod }, "Could not load your cart");

export const getShippingMethods = () => getJson<ShippingMethod[]>("/cart/shipping-methods");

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

// ---------- Orders ----------

export const getPaymentMode = () => getJson<{ mode: "stripe" | "demo" }>("/orders/payment-mode");

export const placeOrder = (items: CartItem[], address: ShippingAddress, shippingMethod: string) =>
  postJson<{ orderId: number; redirectUrl: string }>(
    "/orders/checkout",
    { items, address, shippingMethod },
    "Could not place your order",
  );

export const getOrders = () => getJson<Order[]>("/orders");

export const getOrder = (id: string) => getJson<Order>(`/orders/${id}`);
