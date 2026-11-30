// Simplified state-level base rates for the demo.
// Real stores also add local taxes (e.g., NYC's combined rate is 8.875%).
const STATE_TAX_RATES: Record<string, number> = {
  NY: 0.04,
  NJ: 0.06625,
  CA: 0.0725,
  TX: 0.0625,
  FL: 0.06,
  PA: 0.06,
  MD: 0.06,
  DE: 0,
  OR: 0,
  MT: 0,
  NH: 0,
};

export function calculateSalesTax(subtotalCents: number, state: string): number {
  if (subtotalCents < 0) {
    throw new Error("Subtotal cannot be negative");
  }
  const rate = STATE_TAX_RATES[state.toUpperCase()];
  if (rate === undefined) {
    throw new Error(`Unsupported state: ${state}`);
  }
  return Math.round(subtotalCents * rate);
}
export const SUPPORTED_STATES = Object.keys(STATE_TAX_RATES);
