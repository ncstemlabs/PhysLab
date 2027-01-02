/**
 * Visual scale policy for the Circular Motion simulator.
 *
 * Vector arrows use fixed reference magnitudes so their lengths are
 * proportional to the physical magnitudes in every scene. A value at the
 * reference magnitude fills the longest arrow allowed by the panel; larger
 * values stop at that cap (the numeric readouts still show the exact value).
 *
 * The single-object orbit uses a compressed cube-root radius scale: drawn
 * radius ∝ ∛r, so every radius from 0.2 m to 20 m stays visible, a larger
 * radius always draws a larger circle, and the default 3 m path still fills a
 * useful part of the stage. Comparison mode keeps a shared linear radius scale
 * so the path sizes of A and B can be compared directly.
 */

export const VECTOR_REFERENCE = {
  /** Full-length velocity arrow at 12 m/s. */
  velocity: 12,
  /** Full-length acceleration arrow at 40 m/s². */
  acceleration: 40,
  /** Full-length force arrow at 100 N. */
  force: 100,
} as const;

/** Radius that fills the single-object drawing area. */
export const SINGLE_RADIUS_REFERENCE = 20;
/** Drawn radius follows r^(1/3) in single-object mode. */
export const SINGLE_RADIUS_EXPONENT = 1 / 3;

export interface SceneArrowScales {
  /** Longest arrow the current panel can hold, in pixels. */
  maxArrow: number;
  /** Pixels per (m/s). */
  velocity: number;
  /** Pixels per (m/s²). */
  acceleration: number;
  /** Pixels per newton. */
  force: number;
}

/** Pixels-per-unit factors for one scene, from its longest allowed arrow. */
export function createArrowScales(maxArrow: number): SceneArrowScales {
  const cap = Number.isFinite(maxArrow) ? Math.max(maxArrow, 0) : 0;
  return {
    maxArrow: cap,
    velocity: cap / VECTOR_REFERENCE.velocity,
    acceleration: cap / VECTOR_REFERENCE.acceleration,
    force: cap / VECTOR_REFERENCE.force,
  };
}

/**
 * Arrow length in pixels for a magnitude: linear in the magnitude, capped at
 * maxArrow. Zero, negative or non-finite magnitudes draw nothing.
 */
export function arrowLength(magnitude: number, pixelsPerUnit: number, maxArrow: number): number {
  if (!Number.isFinite(magnitude) || !Number.isFinite(pixelsPerUnit) || !Number.isFinite(maxArrow)) {
    return 0;
  }
  return Math.min(Math.max(magnitude, 0) * Math.max(pixelsPerUnit, 0), Math.max(maxArrow, 0));
}

/**
 * Single-object orbit radius in pixels on a compressed cube-root scale:
 * rPx ∝ r^(1/3), with r = SINGLE_RADIUS_REFERENCE filling maxRadiusPx.
 */
export function singleOrbitRadiusPx(radius: number, maxRadiusPx: number): number {
  const r = clampSingleRadius(radius);
  const max = Number.isFinite(maxRadiusPx) ? Math.max(maxRadiusPx, 0) : 0;
  return Math.max(
    1.6,
    max * Math.pow(r / SINGLE_RADIUS_REFERENCE, SINGLE_RADIUS_EXPONENT),
  );
}

/**
 * Comparison orbit radius in pixels on a scale shared by both objects:
 * the larger of the two radii (referenceMaxRadius) fills maxRadiusPx.
 */
export function comparisonOrbitRadiusPx(
  radius: number,
  maxRadiusPx: number,
  referenceMaxRadius: number,
): number {
  const r = clampSingleRadius(radius);
  const max = Number.isFinite(maxRadiusPx) ? Math.max(maxRadiusPx, 0) : 0;
  const reference = clampSingleRadius(referenceMaxRadius);
  return Math.max(1.6, max * Math.min(r / reference, 1));
}

function clampSingleRadius(radius: number): number {
  if (!Number.isFinite(radius)) return 0.2;
  return Math.min(Math.max(radius, 0.2), SINGLE_RADIUS_REFERENCE);
}
