export type CartLineInput = {
  productId: string;
  qty: number;
};

export type CartLineResult = {
  productId: string;
  name: string;
  imageUrl: string | null;
  category: string | null;
  price: number;
  qty: number;
  lineKey: string;
};

/**
 * Recalculate a set of cart lines into a deterministic list of totals.
 * Prices are always taken from the persisted unit price supplied by the caller
 * (server-authoritative) — client-submitted prices are never trusted.
 */
export const calculateCartTotals = (
  lines: Array<{ productId: string; qty: number; unitPrice: number }>,
  options?: { shipping?: number; freeShippingThreshold?: number }
) => {
  const shipping = options?.shipping ?? 0;
  const linesTotal = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
  const subtotal = linesTotal;
  const shippingCost = subtotal === 0 || (options?.freeShippingThreshold ?? 0) <= 0 || subtotal >= (options?.freeShippingThreshold ?? 0) ? 0 : shipping;
  const total = subtotal + shippingCost;
  return { lines, subtotal, shipping: shippingCost, total };
};

export const roundCurrency = (value: number): number => Math.round(value * 100) / 100;
