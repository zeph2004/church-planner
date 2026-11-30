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

/**
 * Copies text to the clipboard with a fallback for older mobile browsers.
 */
export async function copyTextToClipboard(text) {
  const value = String(text || '').trim();
  if (!value) return false;

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return Boolean(ok);
  } catch {
    return false;
  }
}
