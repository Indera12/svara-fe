import { describe, it, expect } from 'vitest';
import { calculateCartTotals, roundCurrency } from './cart';

describe('calculateCartTotals', () => {
  it('sums line items correctly', () => {
    const result = calculateCartTotals([
      { productId: 'a', qty: 2, unitPrice: 100 },
      { productId: 'b', qty: 1, unitPrice: 50 },
    ]);
    expect(result.subtotal).toBe(250);
    expect(result.total).toBe(250);
  });

  it('returns zero for empty cart', () => {
    const result = calculateCartTotals([]);
    expect(result.subtotal).toBe(0);
    expect(result.total).toBe(0);
  });

  it('handles decimal rounding via roundCurrency', () => {
    expect(roundCurrency(1.2345)).toBe(1.23);
    expect(roundCurrency(1.235)).toBe(1.24);
  });
});