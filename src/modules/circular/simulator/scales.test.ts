import { describe, expect, it } from 'vitest';
import {
  SINGLE_RADIUS_EXPONENT,
  SINGLE_RADIUS_REFERENCE,
  VECTOR_REFERENCE,
  arrowLength,
  comparisonOrbitRadiusPx,
  createArrowScales,
  singleOrbitRadiusPx,
} from './scales';

describe('circular visual scales', () => {
  it('uses documented positive reference magnitudes', () => {
    expect(VECTOR_REFERENCE.velocity).toBeGreaterThan(0);
    expect(VECTOR_REFERENCE.acceleration).toBeGreaterThan(0);
    expect(VECTOR_REFERENCE.force).toBeGreaterThan(0);
    expect(SINGLE_RADIUS_REFERENCE).toBe(20);
  });

  it('maps a reference magnitude to the full allowed arrow length', () => {
    for (const maxArrow of [66, 84, 112]) {
      const scales = createArrowScales(maxArrow);
      expect(arrowLength(VECTOR_REFERENCE.velocity, scales.velocity, scales.maxArrow)).toBeCloseTo(
        maxArrow,
        10,
      );
      expect(
        arrowLength(VECTOR_REFERENCE.acceleration, scales.acceleration, scales.maxArrow),
      ).toBeCloseTo(maxArrow, 10);
      expect(arrowLength(VECTOR_REFERENCE.force, scales.force, scales.maxArrow)).toBeCloseTo(
        maxArrow,
        10,
      );
    }
  });

  it('keeps velocity arrows proportional: 3, 6 and 9 m/s are 1 : 2 : 3', () => {
    const scales = createArrowScales(120);
    const lengths = [3, 6, 9].map((v) => arrowLength(v, scales.velocity, scales.maxArrow));
    expect(lengths[1] / lengths[0]).toBeCloseTo(2, 10);
    expect(lengths[2] / lengths[0]).toBeCloseTo(3, 10);
  });

  it('keeps centripetal-acceleration arrows squared: 3, 12 and 27 m/s² are 1 : 4 : 9', () => {
    const scales = createArrowScales(120);
    const lengths = [3, 12, 27].map((a) => arrowLength(a, scales.acceleration, scales.maxArrow));
    expect(lengths[1] / lengths[0]).toBeCloseTo(4, 10);
    expect(lengths[2] / lengths[0]).toBeCloseTo(9, 10);
  });

  it('keeps force arrows proportional to mass: 6, 24 and 96 N are 1 : 4 : 16', () => {
    const scales = createArrowScales(120);
    const lengths = [6, 24, 96].map((f) => arrowLength(f, scales.force, scales.maxArrow));
    expect(lengths[1] / lengths[0]).toBeCloseTo(4, 10);
    expect(lengths[2] / lengths[0]).toBeCloseTo(16, 10);
  });

  it('caps arrows at the full-scale reference and ignores invalid values', () => {
    const scales = createArrowScales(112);
    expect(arrowLength(30, scales.velocity, scales.maxArrow)).toBe(112);
    expect(arrowLength(4500, scales.acceleration, scales.maxArrow)).toBe(112);
    expect(arrowLength(9000, scales.force, scales.maxArrow)).toBe(112);
    expect(arrowLength(0, scales.velocity, scales.maxArrow)).toBe(0);
    expect(arrowLength(-5, scales.force, scales.maxArrow)).toBe(0);
    expect(arrowLength(Number.NaN, scales.force, scales.maxArrow)).toBe(0);
    expect(createArrowScales(-10).velocity).toBe(0);
  });

  it('draws single-object circles on a compressed cube-root radius scale', () => {
    const maxR = 180;
    expect(SINGLE_RADIUS_EXPONENT).toBeCloseTo(1 / 3, 12);
    // Drawn radius cubed per metre of real radius is constant: rPx ∝ ∛r.
    const cubeRatio = (r: number) => singleOrbitRadiusPx(r, maxR) ** 3 / r;
    const reference = cubeRatio(4);
    for (const r of [0.2, 1.5, 3, 6, 12, 20]) {
      expect(cubeRatio(r)).toBeCloseTo(reference, 6);
    }
    // r = 1.5 → 6 (4× the radius) draws a circle 4^(1/3) ≈ 1.59× wider.
    const ratio = singleOrbitRadiusPx(6, maxR) / singleOrbitRadiusPx(1.5, maxR);
    expect(ratio).toBeCloseTo(Math.cbrt(4), 10);
    // The default 3 m path is large enough to anchor the scene.
    expect(singleOrbitRadiusPx(3, maxR)).toBeGreaterThan(maxR * 0.5);
  });

  it('keeps single-object circles inside the drawing area for every radius', () => {
    const maxR = 180;
    let previous = 0;
    for (const r of [0.2, 0.5, 1.5, 3, 6, 10, 15, 20]) {
      const px = singleOrbitRadiusPx(r, maxR);
      expect(px).toBeGreaterThanOrEqual(previous);
      expect(px).toBeLessThanOrEqual(maxR + 1e-9);
      previous = px;
    }
    expect(singleOrbitRadiusPx(20, maxR)).toBeCloseTo(maxR, 6);
    expect(singleOrbitRadiusPx(99, maxR)).toBeCloseTo(maxR, 6);
    expect(singleOrbitRadiusPx(-4, maxR)).toBeCloseTo(singleOrbitRadiusPx(0.2, maxR), 10);
    expect(singleOrbitRadiusPx(3, maxR)).toBeGreaterThanOrEqual(1.6);
  });

  it('keeps a shared linear radius scale in comparison mode', () => {
    const maxPx = 120;
    const a = comparisonOrbitRadiusPx(2, maxPx, 4);
    const b = comparisonOrbitRadiusPx(4, maxPx, 4);
    expect(a).toBeCloseTo(60, 10);
    expect(b).toBeCloseTo(120, 10);
    expect(b / a).toBeCloseTo(2, 10);

    const small = comparisonOrbitRadiusPx(2, maxPx, 8);
    const large = comparisonOrbitRadiusPx(8, maxPx, 8);
    expect(large / small).toBeCloseTo(4, 10);
    expect(large).toBeCloseTo(120, 10);
    expect(comparisonOrbitRadiusPx(30, maxPx, 20)).toBeCloseTo(120, 10);
  });
});
