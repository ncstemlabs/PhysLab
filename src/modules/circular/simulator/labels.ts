import { formatNumber, signedFixed } from '../../../lib/format';
import type { CircularPhase, RotationDirection } from '../../../physics/circular';

export const DIRECTION_LABEL: Record<RotationDirection, string> = {
  ccw: 'Counterclockwise',
  cw: 'Clockwise',
};

export const DIRECTION_GLYPH: Record<RotationDirection, string> = {
  ccw: '↺',
  cw: '↻',
};

export const PHASE_LABEL: Record<CircularPhase, string> = {
  uniform: 'Uniform circular motion',
  'speeding-up': 'Speeding up',
  'slowing-down': 'Slowing down',
  'at-rest': 'At rest',
};

/** Period or frequency, with an em dash while the object is at rest. */
export function optionalFixed(value: number | null, digits = 2): string {
  return value === null ? '—' : formatNumber(value, digits);
}

/** "θ = 1.57 rad (90.0°)" with a true minus sign for clockwise angles. */
export function angleText(theta: number, degrees: number): string {
  return `${signedFixed(theta, 2)} rad (${signedFixed(degrees, 1)}°)`;
}

/**
 * Compare two scalar values in words for the live comparison analysis.
 * `name` should be a singular noun phrase such as "centripetal acceleration".
 */
export function ratioSentence(a: number, b: number, name: string, unit: string): string {
  const scale = Math.max(Math.abs(a), Math.abs(b), 1e-9);
  const equal = Math.abs(a - b) <= scale * 1e-6;
  if (equal) {
    return a <= 1e-9
      ? `Both objects have zero ${name}.`
      : `Both objects have the same ${name}: ${formatNumber(a, 2)} ${unit}.`;
  }
  if (a <= 1e-9) {
    return `Object B has the only nonzero ${name}: ${formatNumber(b, 2)} ${unit}.`;
  }
  if (b <= 1e-9) {
    return `Object A has the only nonzero ${name}: ${formatNumber(a, 2)} ${unit}.`;
  }
  const ratio = a > b ? a / b : b / a;
  const larger = a > b ? 'A' : 'B';
  const smaller = a > b ? 'B' : 'A';
  return `Object ${larger} has ${formatNumber(ratio, 2)}× the ${name} of Object ${smaller}.`;
}
