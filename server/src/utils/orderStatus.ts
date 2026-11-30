export type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELED";

// Which status an admin can move an order to next.
// Orders move forward only: a delivered order can't go back to "shipped".
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CANCELED"],
  PAID: ["SHIPPED", "CANCELED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELED: [],
};

export function allowedNextStatuses(current: OrderStatus): OrderStatus[] {
  return NEXT[current] ?? [];
}

export function canChangeStatus(current: OrderStatus, next: unknown): next is OrderStatus {
  return allowedNextStatuses(current).includes(next as OrderStatus);
}
