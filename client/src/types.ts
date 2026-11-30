export interface Product {
  id: number;
  name: string;
  category: string;
  priceCents: number;
  stock: number;
  imageUrl: string;
}

export const formatPrice = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export interface CartQuoteLine {
  productId: number;
  name: string;
  imageUrl: string;
  priceCents: number;
  stock: number;
  quantity: number;
  lineTotalCents: number;
}

export interface CartQuote {
  lines: CartQuoteLine[];
  problems: string[];
  itemCount: number;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
  createdAt: string;
}

export interface ShippingMethod {
  id: string;
  label: string;
  priceCents: number;
  freeOverCents: number | null;
  estimate: string;
}

export interface ShippingAddress {
  fullName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zip: string;
}

export interface OrderItem {
  id: number;
  productId: number;
  name: string;
  priceCents: number;
  quantity: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  fullName: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  zip: string;
  shippingMethod: string;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  createdAt: string;
  paidAt: string | null;
  items: OrderItem[];
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELED";

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Awaiting payment",
  PAID: "Paid",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELED: "Canceled",
};

// ---------- Admin ----------

export interface AdminProduct extends Product {
  isActive: boolean;
  createdAt: string;
}

export interface AdminOrder extends Order {
  user: { name: string; email: string };
  nextStatuses: OrderStatus[];
}

export interface AdminStats {
  revenueCents: number;
  paidOrders: number;
  ordersToShip: number;
  lowStock: { id: number; name: string; stock: number }[];
}

export interface ProductForm {
  name: string;
  category: string;
  price: string; // dollars, as typed
  stock: string;
  imageUrl: string;
}
