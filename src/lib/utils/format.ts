export const formatINR = (amount: number | string | { toNumber(): number } | null | undefined, fractionDigits = 2): string => {
  const value = typeof amount === 'object' && amount !== null && 'toNumber' in amount ? amount.toNumber() : Number(amount ?? 0);
  if (!Number.isFinite(value)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
};
