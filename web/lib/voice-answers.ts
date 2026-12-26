/**
 * Reads a number from one dictated sentence, such as "15000", "15k", "about 15 thousand" or "2.4 metres".
 * Returns null when no number is heard. The person checks the field before saving.
 */
export function parseSpokenNumber(text: string): string | null {
  const amount = text.toLowerCase().match(/(\d[\d,]*(?:\.\d+)?)\s*(k|thousand)?\b/);
  if (!amount) return null;
  const value = Number(amount[1].replace(/,/g, ""));
  if (!Number.isFinite(value)) return null;
  return String(amount[2] ? value * 1000 : value);
}
