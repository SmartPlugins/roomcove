// Money is added up in whole cents, so totals never pick up rounding errors.

export const toCents = (usd: number) => Math.round(usd * 100);

export function formatCents(cents: number) {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents % 100 === 0 ? 0 : 2 });
}
