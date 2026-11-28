/**
 * Formats a numeric amount into Tanzanian Shillings with no decimals.
 * Example: 1250000 -> "TZS 1,250,000"
 */
export function formatTZS(amount) {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? Math.round(numeric) : 0;
  const isNegative = safeValue < 0;
  const formatted = Math.abs(safeValue).toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });

  return isNegative ? `-TZS ${formatted}` : `TZS ${formatted}`;
}
