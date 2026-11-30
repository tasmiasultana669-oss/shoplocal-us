export interface ShippingMethod {
  id: string;
  label: string;
  priceCents: number;
  freeOverCents: number | null; // free when the subtotal is at least this much
  estimate: string;
}

export const SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: "standard",
    label: "Standard (USPS Ground)",
    priceCents: 599,
    freeOverCents: 5000,
    estimate: "5–7 business days",
  },
  {
    id: "express",
    label: "Express (UPS 2nd Day Air)",
    priceCents: 1499,
    freeOverCents: null,
    estimate: "2 business days",
  },
];

export function findShippingMethod(id: unknown): ShippingMethod | undefined {
  return SHIPPING_METHODS.find((method) => method.id === id);
}

export function calculateShipping(methodId: string, subtotalCents: number): number {
  const method = findShippingMethod(methodId);
  if (!method) throw new Error(`Unknown shipping method: ${methodId}`);
  if (subtotalCents === 0) return 0;
  if (method.freeOverCents !== null && subtotalCents >= method.freeOverCents) return 0;
  return method.priceCents;
}
