/** Format a number for the interface. Non-finite values show an em dash. */
export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—';
  return value.toFixed(digits);
}

/** Remove negative zero and values that round to zero at two decimals. */
export function cleanZero(value: number): number {
  return Math.abs(value) < 0.0005 ? 0 : value;
}

/** Fixed-decimal number for live equations; negative values use a true minus sign. */
export function signedFixed(value: number, digits = 2): string {
  const v = cleanZero(value);
  return v < 0 ? `−${Math.abs(v).toFixed(digits)}` : v.toFixed(digits);
}

/** Addend for a live sum; negative values are wrapped in brackets. */
export function addendFixed(value: number, digits = 2): string {
  const v = cleanZero(value);
  return v < 0 ? `(−${Math.abs(v).toFixed(digits)})` : v.toFixed(digits);
}
