import type {
  AdminOrder,
  AdminProduct,
  AdminStats,
  CartQuote,
  Order,
  OrderStatus,
  Product,
  ProductForm,
  ShippingAddress,
  ShippingMethod,
  User,
} from "./types";
import type { CartItem } from "./context/CartContext";

// The backend address. On the live site the browser calls /api on the same website,
// and Vercel forwards those requests to the backend (see vercel.json).
// Locally it's the dev server on port 4000. Tests can override it with VITE_API_URL.
const API_URL =
  import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? "/api" : "http://localhost:4000/api");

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
  return sendJson<T>("POST", path, body, fallbackError);
}

async function sendJson<T>(
  method: "POST" | "PUT" | "PATCH",
  path: string,
  body: unknown,
  fallbackError: string,
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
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

// ---------- Admin ----------

export const getAdminStats = () => getJson<AdminStats>("/admin/stats");

export const getAdminProducts = () => getJson<AdminProduct[]>("/admin/products");

export const getAdminProduct = (id: string) => getJson<AdminProduct>(`/admin/products/${id}`);

export const createProduct = (form: ProductForm) =>
  sendJson<AdminProduct>("POST", "/admin/products", form, "Could not create product");

export const updateProduct = (id: number, form: ProductForm) =>
  sendJson<AdminProduct>("PUT", `/admin/products/${id}`, form, "Could not save product");

export const setProductActive = (id: number, isActive: boolean) =>
  sendJson<AdminProduct>("PATCH", `/admin/products/${id}/active`, { isActive }, "Could not update product");

export const getAdminOrders = (status: string) =>
  getJson<AdminOrder[]>(`/admin/orders${status ? `?status=${status}` : ""}`);

export const updateOrderStatus = (id: number, status: OrderStatus) =>
  sendJson<AdminOrder>("PATCH", `/admin/orders/${id}/status`, { status }, "Could not update order");
