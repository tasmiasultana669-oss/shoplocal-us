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
  taxCents: number;
  totalCents: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}
