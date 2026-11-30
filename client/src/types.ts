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
  status: "PENDING" | "PAID" | "CANCELED";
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
