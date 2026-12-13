import { describe, expect, it } from 'vitest';
import {
  GRAVITY_MAX,
  GRAVITY_MIN,
  GRAVITY_PRESETS,
  STANDARD_GRAVITY,
  downwardDisplacement,
  fallTime,
  heightAt,
  sampleFall,
  speedAt,
  weight,
} from './gravity';

const earthRest = { startHeight: 10, gravity: 9.81, initialVelocity: 0 };

describe('heightAt — s(t) = ut + ½gt²', () => {
  it('falls 4.905 m after 1 s from rest on Earth', () => {
    expect(heightAt(1, earthRest)).toBeCloseTo(10 - 4.905, 9);
  });

  it('starts at the release height', () => {
    expect(heightAt(0, earthRest)).toBe(10);
  });

  it('includes the initial downward velocity', () => {
    expect(heightAt(2, { startHeight: 100, gravity: 9.81, initialVelocity: 5 })).toBeCloseTo(
      100 - (5 * 2 + 0.5 * 9.81 * 4),
      9,
    );
  });

  it('stops at ground level instead of going below it', () => {
    expect(heightAt(100, earthRest)).toBe(0);
  });

  it('does not depend on mass or weight', () => {
    // The motion functions take no mass argument, so the trajectory is
    // identical for every mass. Weight is the only mass-dependent quantity.
    const light = sampleFall(1.2345, earthRest);
    const heavy = sampleFall(1.2345, earthRest);
    expect(light).toEqual(heavy);
    expect(weight(1, 9.81)).not.toBeCloseTo(weight(100, 9.81), 3);
  });
});

describe('speedAt — v(t) = u + gt', () => {
  it('reaches 9.81 m/s downward after 1 s from rest on Earth', () => {
    expect(speedAt(1, earthRest)).toBeCloseTo(9.81, 9);
  });

  it('adds the initial velocity', () => {
    expect(speedAt(2, { startHeight: 10, gravity: 9.81, initialVelocity: 4 })).toBeCloseTo(
      4 + 9.81 * 2,
      9,
    );
  });

  it('starts at rest when u = 0', () => {
    expect(speedAt(0, earthRest)).toBe(0);
  });
});

describe('weight — F = mg', () => {
  it('gives 19.62 N for 2 kg on Earth', () => {
    expect(weight(2, STANDARD_GRAVITY)).toBeCloseTo(19.62, 9);
  });

  it('gives 1.62 N for 1 kg on the Moon', () => {
    expect(weight(1, 1.62)).toBeCloseTo(1.62, 9);
  });

  it('is zero for zero mass', () => {
    expect(weight(0, 9.81)).toBe(0);
  });
});

describe('fallTime — analytic ground time', () => {
  it('matches the closed-form solution for 10 m on Earth', () => {
    expect(fallTime(earthRest)).toBeCloseTo(Math.sqrt((2 * 10) / 9.81), 9);
    expect(fallTime(earthRest)).toBeCloseTo(1.42784, 4);
  });

  it('makes height zero exactly at the computed time and positive just before', () => {
    for (const preset of GRAVITY_PRESETS) {
      for (const startHeight of [1, 5, 10, 42.5]) {
        for (const initialVelocity of [0, 3, 12]) {
          const conditions = { startHeight, gravity: preset.gravity, initialVelocity };
          const t = fallTime(conditions);
          expect(heightAt(t, conditions)).toBeCloseTo(0, 9);
          expect(heightAt(t - 1e-6, conditions)).toBeGreaterThan(0);
        }
      }
    }
  });

  it('agrees with the velocity equation at impact', () => {
    for (const preset of GRAVITY_PRESETS) {
      const conditions = { startHeight: 20, gravity: preset.gravity, initialVelocity: 2 };
      const t = fallTime(conditions);
      expect(speedAt(t, conditions)).toBeCloseTo(
        Math.sqrt(2 * preset.gravity * 20 + 2 ** 2),
        6,
      );
    }
  });

  it('takes longer on weaker gravity', () => {
    const moon = { startHeight: 10, gravity: 1.62, initialVelocity: 0 };
    const mars = { startHeight: 10, gravity: 3.71, initialVelocity: 0 };
    const jupiter = { startHeight: 10, gravity: 24.79, initialVelocity: 0 };
    expect(fallTime(moon)).toBeGreaterThan(fallTime(mars));
    expect(fallTime(mars)).toBeGreaterThan(fallTime(earthRest));
    expect(fallTime(earthRest)).toBeGreaterThan(fallTime(jupiter));
  });

  it('shortens when the object is thrown downward', () => {
    const thrown = { startHeight: 10, gravity: 9.81, initialVelocity: 10 };
    expect(fallTime(thrown)).toBeLessThan(fallTime(earthRest));
  });

  it('falls further for a higher drop', () => {
    const low = fallTime({ ...earthRest, startHeight: 2 });
    const high = fallTime({ ...earthRest, startHeight: 20 });
    expect(high / low).toBeCloseTo(Math.sqrt(10), 9);
  });

  it('handles zero gravity with an initial velocity', () => {
    expect(fallTime({ startHeight: 10, gravity: 0, initialVelocity: 2 })).toBeCloseTo(5, 9);
  });

  it('returns Infinity when it can never land', () => {
    expect(fallTime({ startHeight: 10, gravity: 0, initialVelocity: 0 })).toBe(
      Number.POSITIVE_INFINITY,
    );
  });
});

describe('sampleFall', () => {
  it('stops the clock at the ground and reports landing', () => {
    const impact = sampleFall(99, earthRest);
    expect(impact.landed).toBe(true);
    expect(impact.height).toBe(0);
    expect(impact.time).toBeCloseTo(fallTime(earthRest), 9);
  });

  it('is not landed before the ground time', () => {
    expect(sampleFall(1, earthRest).landed).toBe(false);
    expect(sampleFall(1, earthRest).height).toBeGreaterThan(0);
  });

  it('clamps negative time to zero', () => {
    expect(sampleFall(-3, earthRest).time).toBe(0);
    expect(sampleFall(-3, earthRest).height).toBe(10);
  });

  it('keeps velocity consistent with the sampled time', () => {
    const s = sampleFall(0.75, { startHeight: 10, gravity: 9.81, initialVelocity: 1.5 });
    expect(s.speed).toBeCloseTo(1.5 + 9.81 * 0.75, 9);
    expect(s.height).toBeCloseTo(10 - (1.5 * 0.75 + 0.5 * 9.81 * 0.75 ** 2), 9);
  });
});

describe('consistency with numerical integration', () => {
  it('matches a fine-grained midpoint integration of a = g', () => {
    const conditions = { startHeight: 100, gravity: 9.81, initialVelocity: 3 };
    const duration = 1.5;
    const dt = 0.0001;
    const steps = Math.round(duration / dt);
    let distance = 0;
    for (let step = 0; step < steps; step += 1) {
      // Velocity at the midpoint of the step; exact for linear velocity.
      distance += speedAt(step * dt + dt / 2, conditions) * dt;
    }
    expect(downwardDisplacement(duration, conditions.gravity, conditions.initialVelocity)).toBeCloseTo(
      distance,
      3,
    );
    expect(conditions.startHeight - heightAt(duration, conditions)).toBeCloseTo(distance, 3);
  });
});

describe('gravity presets', () => {
  it('uses the documented surface values', () => {
    const byId = Object.fromEntries(GRAVITY_PRESETS.map((p) => [p.id, p.gravity]));
    expect(byId.earth).toBe(9.81);
    expect(byId.moon).toBe(1.62);
    expect(byId.mars).toBe(3.71);
    expect(byId.jupiter).toBe(24.79);
  });

  it('keeps every preset inside the slider range', () => {
    for (const preset of GRAVITY_PRESETS) {
      expect(preset.gravity).toBeGreaterThanOrEqual(GRAVITY_MIN);
      expect(preset.gravity).toBeLessThanOrEqual(GRAVITY_MAX);
    }
  });
});
