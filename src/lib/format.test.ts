import { describe, expect, it } from 'vitest';
import { addendFixed, cleanZero, formatNumber, signedFixed } from './format';

describe('format helpers', () => {
  it('formatNumber shows non-finite values as a dash', () => {
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('—');
    expect(formatNumber(1.234, 2)).toBe('1.23');
  });

  it('cleanZero removes negative zero', () => {
    expect(Object.is(cleanZero(-0.0001), 0)).toBe(true);
    expect(cleanZero(-0.01)).toBe(-0.01);
  });

  it('signedFixed uses a true minus sign and never shows negative zero', () => {
    expect(signedFixed(-0.2943)).toBe('−0.29');
    expect(signedFixed(0)).toBe('0.00');
    expect(signedFixed(-0.0001)).toBe('0.00');
    expect(signedFixed(5.016)).toBe('5.02');
  });

  it('addendFixed wraps negative addends in brackets', () => {
    expect(addendFixed(-4.905)).toBe('(−4.91)');
    expect(addendFixed(0)).toBe('0.00');
    expect(addendFixed(1.5)).toBe('1.50');
  });
});
