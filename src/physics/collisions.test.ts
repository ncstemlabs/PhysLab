import { describe, expect, it } from 'vitest';
import {
  buildCollisionScenario,
  energyLoss,
  finalVelocities,
  kineticEnergy,
  momentum,
  objectRadius,
  restitutionFor,
  restitutionFromVelocities,
  systemState,
  type CollisionParams,
} from './collisions';

const setup = (patch: Partial<CollisionParams> = {}): CollisionParams => ({
  massA: 2,
  velocityA: 6,
  positionA: -4,
  massB: 2,
  velocityB: 0,
  positionB: 4,
  restitution: 1,
  ...patch,
});

/** Build a scenario and report the total momentum and energy after impact. */
function totals(params: CollisionParams) {
  const scenario = buildCollisionScenario(params);
  return {
    scenario,
    momentumBefore: scenario.before.totalMomentum,
    momentumAfter: scenario.after.totalMomentum,
    energyBefore: scenario.before.totalKineticEnergy,
    energyAfter: scenario.after.totalKineticEnergy,
  };
}

describe('momentum and kinetic energy', () => {
  it('uses p = mv with a sign that follows the velocity', () => {
    expect(momentum(2, 3)).toBe(6);
    expect(momentum(2, -3)).toBe(-6);
    expect(momentum(0.5, 0)).toBe(0);
  });

  it('uses KE = ½mv², which is always non-negative', () => {
    expect(kineticEnergy(2, 3)).toBeCloseTo(9, 12);
    expect(kineticEnergy(2, -3)).toBeCloseTo(9, 12);
    expect(kineticEnergy(4, 0)).toBe(0);
  });

  it('sums a pair of objects into one system state', () => {
    const state = systemState(2, 6, 3, -2);
    expect(state.momentumA).toBe(12);
    expect(state.momentumB).toBe(-6);
    expect(state.totalMomentum).toBe(6);
    expect(state.kineticEnergyA).toBe(36);
    expect(state.kineticEnergyB).toBe(6);
    expect(state.totalKineticEnergy).toBe(42);
  });
});

describe('final velocity formula', () => {
  it('swaps the velocities for equal masses in an elastic collision', () => {
    const { vA, vB } = finalVelocities(2, 6, 2, 0, 1);
    expect(vA).toBeCloseTo(0, 12);
    expect(vB).toBeCloseTo(6, 12);
  });

  it('handles unequal masses in an elastic collision', () => {
    // 2 kg at 4 m/s hits a stationary 6 kg object.
    const { vA, vB } = finalVelocities(2, 4, 6, 0, 1);
    expect(vA).toBeCloseTo(-2, 12);
    expect(vB).toBeCloseTo(2, 12);
    expect(0.5 * 2 * vA * vA + 0.5 * 6 * vB * vB).toBeCloseTo(0.5 * 2 * 16, 10);
  });

  it('lets a heavy object keep moving forward and kick the light one faster', () => {
    const { vA, vB } = finalVelocities(8, 4, 1, 0, 1);
    expect(vA).toBeCloseTo(28 / 9, 12);
    expect(vB).toBeCloseTo(64 / 9, 12);
    expect(vA).toBeGreaterThan(0);
    expect(vB).toBeGreaterThan(vA);
  });

  it('gives both objects one shared velocity when e = 0', () => {
    const { vA, vB } = finalVelocities(3, 6, 1, 0, 0);
    expect(vA).toBeCloseTo(4.5, 12);
    expect(vB).toBeCloseTo(4.5, 12);
    expect(vA).toBe(vB);
  });

  it('handles a head-on collision', () => {
    const { vA, vB } = finalVelocities(1, 2, 2, -1, 1);
    expect(vA).toBeCloseTo(-2, 12);
    expect(vB).toBeCloseTo(1, 12);
    expect(1 * vA + 2 * vB).toBeCloseTo(0, 12);
  });

  it('handles two objects moving in the same direction', () => {
    // 1 kg at 6 m/s catches a 3 kg object at 2 m/s.
    const { vA, vB } = finalVelocities(1, 6, 3, 2, 1);
    expect(vA).toBeCloseTo(0, 12);
    expect(vB).toBeCloseTo(4, 12);
  });

  it('handles two objects moving in opposite directions with e = 0.5', () => {
    // 3 kg at 4 m/s meets 2 kg moving left at 6 m/s.
    const { vA, vB } = finalVelocities(3, 4, 2, -6, 0.5);
    expect(vA).toBeCloseTo(-2, 12);
    expect(vB).toBeCloseTo(3, 12);
    expect(3 * vA + 2 * vB).toBeCloseTo(0, 12);
    const before = 0.5 * 3 * 16 + 0.5 * 2 * 36;
    const after = 0.5 * 3 * vA * vA + 0.5 * 2 * vB * vB;
    expect(after).toBeCloseTo(15, 10);
    expect(before).toBeCloseTo(60, 10);
  });

  it('avoids division by zero for zero or tiny masses and clamps e', () => {
    const zero = finalVelocities(0, 5, 0, -5, 1);
    expect(Number.isFinite(zero.vA)).toBe(true);
    expect(Number.isFinite(zero.vB)).toBe(true);
    const tiny = finalVelocities(1e-12, 3, 1e-12, -3, 0.5);
    expect(Number.isFinite(tiny.vA)).toBe(true);
    expect(Number.isFinite(tiny.vB)).toBe(true);
    const high = finalVelocities(2, 6, 2, 0, 4);
    expect(high.vB).toBeCloseTo(6, 12);
    const low = finalVelocities(2, 6, 2, 0, -3);
    expect(low.vA).toBe(low.vB);
  });
});

describe('coefficient of restitution', () => {
  it('recovers e = (v₂ − v₁) / (u₁ − u₂)', () => {
    expect(restitutionFromVelocities(6, 0, 0, 6)).toBeCloseTo(1, 12);
    expect(restitutionFromVelocities(6, 0, 1.5, 4.5)).toBeCloseTo(0.5, 12);
    expect(restitutionFromVelocities(4, -2, 1, 1)).toBeCloseTo(0, 12);
    expect(restitutionFromVelocities(4, -2, -2, 4)).toBeCloseTo(1, 12);
  });

  it('returns null when there is no relative velocity', () => {
    expect(restitutionFromVelocities(3, 3, -1, 2)).toBeNull();
  });

  it('round-trips through the final velocity formula', () => {
    for (const e of [1, 0.75, 0.5, 0.25, 0]) {
      const { vA, vB } = finalVelocities(3.2, 4.5, 1.7, -2.5, e);
      expect(restitutionFromVelocities(4.5, -2.5, vA, vB)).toBeCloseTo(e, 12);
    }
  });

  it('maps the three collision types to the right restitution', () => {
    expect(restitutionFor('elastic', 0.2)).toBe(1);
    expect(restitutionFor('perfectly-inelastic', 0.9)).toBe(0);
    expect(restitutionFor('inelastic', 0.5)).toBeCloseTo(0.5, 12);
    expect(restitutionFor('inelastic', 1)).toBeCloseTo(0.95, 12);
    expect(restitutionFor('inelastic', 0)).toBeCloseTo(0.05, 12);
  });
});

describe('conservation laws', () => {
  const masses = [0.1, 0.5, 1, 2, 5, 12, 20];
  const velocities = [-15, -7.5, -1, 0, 2, 6, 15];
  const restitutions = [1, 0.75, 0.5, 0.25, 0];

  it('conserves total momentum for every mass, velocity and e', () => {
    for (const mA of masses) {
      for (const mB of masses) {
        for (const uA of velocities) {
          for (const uB of velocities) {
            for (const e of restitutions) {
              const { vA, vB } = finalVelocities(mA, uA, mB, uB, e);
              const before = mA * uA + mB * uB;
              const after = mA * vA + mB * vB;
              expect(Math.abs(after - before)).toBeLessThan(1e-9);
            }
          }
        }
      }
    }
  });

  it('conserves kinetic energy only when e = 1', () => {
    for (const mA of masses) {
      for (const mB of masses) {
        for (const uA of [15, 6, -2]) {
          for (const uB of [-15, -3, 0, 4]) {
            const { vA, vB } = finalVelocities(mA, uA, mB, uB, 1);
            const before = 0.5 * mA * uA * uA + 0.5 * mB * uB * uB;
            const after = 0.5 * mA * vA * vA + 0.5 * mB * vB * vB;
            expect(Math.abs(after - before)).toBeLessThan(1e-8 * Math.max(before, 1));
          }
        }
      }
    }
  });

  it('reduces kinetic energy for inelastic collisions when objects approach', () => {
    for (const e of [0.95, 0.75, 0.5, 0.25, 0.05]) {
      const { vA, vB } = finalVelocities(3, 5, 2, -1, e);
      const before = 0.5 * 3 * 25 + 0.5 * 2 * 1;
      const after = 0.5 * 3 * vA * vA + 0.5 * 2 * vB * vB;
      expect(after).toBeLessThan(before);
      expect(after).toBeGreaterThan(0);
    }
  });

  it('loses the most kinetic energy when e = 0, then less as e grows', () => {
    const params = setup({ massA: 4, velocityA: 5, massB: 2, velocityB: -1 });
    const losses = [0, 0.25, 0.5, 0.75, 1].map((e) => {
      const { scenario } = totals({ ...params, restitution: e });
      return scenario.before.totalKineticEnergy - scenario.after.totalKineticEnergy;
    });
    for (let index = 1; index < losses.length; index += 1) {
      expect(losses[index]).toBeLessThanOrEqual(losses[index - 1] + 1e-9);
    }
    expect(losses[0]).toBeGreaterThan(0);
    expect(losses[4]).toBeCloseTo(0, 9);
  });

  it('leaves total kinetic energy unchanged when the objects do not meet', () => {
    const { scenario } = totals(setup({ velocityA: -3, velocityB: 4 }));
    expect(scenario.willCollide).toBe(false);
    expect(scenario.after.totalKineticEnergy).toBeCloseTo(scenario.before.totalKineticEnergy, 12);
    expect(scenario.after.totalMomentum).toBeCloseTo(scenario.before.totalMomentum, 12);
  });
});

describe('energy loss formula', () => {
  it('matches the kinetic energy difference for elastic, inelastic and perfect impacts', () => {
    const cases = [
      { e: 1, expected: 0 },
      { e: 0.5, expected: 18 },
      { e: 0, expected: 24 },
    ];
    for (const item of cases) {
      const params = setup({
        massA: 4,
        velocityA: 5,
        massB: 2,
        velocityB: -1,
        restitution: item.e,
      });
      const loss = energyLoss(4, 5, 2, -1, item.e);
      expect(loss).toBeCloseTo(item.expected, 10);
      const { scenario } = totals(params);
      expect(scenario.kineticEnergyLost).toBeCloseTo(item.expected, 8);
      expect(scenario.before.totalKineticEnergy - scenario.after.totalKineticEnergy).toBeCloseTo(
        item.expected,
        8,
      );
    }
  });
});

describe('collision scenario timeline', () => {
  it('meets at the exact contact time with no overlap', () => {
    const scenario = buildCollisionScenario(setup());
    expect(scenario.willCollide).toBe(true);
    const t = scenario.impactTime;
    expect(t).not.toBeNull();
    if (t === null) return;
    const gap = 8 - (scenario.radiusA + scenario.radiusB);
    expect(t).toBeCloseTo(gap / 6, 10);

    const justBefore = scenario.stateAt(t - 1e-6);
    expect(justBefore.collided).toBe(false);
    expect(justBefore.phase).toBe('before');
    expect(justBefore.velocityA).toBe(6);
    expect(justBefore.velocityB).toBe(0);
    expect(justBefore.xB - justBefore.xA).toBeGreaterThan(scenario.radiusA + scenario.radiusB);

    const atImpact = scenario.stateAt(t);
    expect(atImpact.collided).toBe(true);
    expect(atImpact.phase).toBe('after');
    expect(atImpact.xB - atImpact.xA).toBeCloseTo(scenario.radiusA + scenario.radiusB, 9);
    expect(scenario.impactX).toBeCloseTo(atImpact.xA + scenario.radiusA, 9);
    expect(scenario.impactX).toBeCloseTo(atImpact.xB - scenario.radiusB, 9);
  });

  it('applies final velocities after impact and never collides a second time', () => {
    const scenario = buildCollisionScenario(setup());
    const t = scenario.impactTime ?? 0;
    const after = scenario.stateAt(t + 1e-6);
    expect(after.velocityA).toBeCloseTo(0, 9);
    expect(after.velocityB).toBeCloseTo(6, 9);
    expect(scenario.after.velocityA).toBeCloseTo(0, 12);

    // The relative velocity now separates the objects, so the gap grows.
    const later = scenario.stateAt(t + 0.5);
    const far = scenario.stateAt(t + 1.0);
    expect(later.collided).toBe(true);
    expect(far.xB - far.xA).toBeGreaterThan(later.xB - later.xA);
    expect(far.velocityA).toBe(scenario.after.velocityA);
    expect(far.velocityB).toBe(scenario.after.velocityB);
    expect(far.totalMomentum).toBeCloseTo(scenario.before.totalMomentum, 10);
  });

  it('keeps both objects touching and moving together when e = 0', () => {
    const scenario = buildCollisionScenario(
      setup({ massA: 4, velocityA: 5, positionA: -5, massB: 2, velocityB: -1, positionB: 5, restitution: 0 }),
    );
    const t = scenario.impactTime ?? 0;
    const atImpact = scenario.stateAt(t);
    expect(atImpact.velocityA).toBeCloseTo(3, 9);
    expect(atImpact.velocityB).toBeCloseTo(3, 9);
    for (const dt of [0.1, 0.5, 1.5]) {
      const later = scenario.stateAt(t + dt);
      expect(later.xB - later.xA).toBeCloseTo(scenario.radiusA + scenario.radiusB, 9);
      expect(later.velocityA).toBeCloseTo(3, 9);
      expect(later.velocityB).toBeCloseTo(3, 9);
    }
    expect(scenario.before.totalMomentum).toBeCloseTo(18, 10);
    expect(scenario.after.totalMomentum).toBeCloseTo(18, 10);
    expect(scenario.before.totalKineticEnergy).toBeCloseTo(51, 10);
    expect(scenario.after.totalKineticEnergy).toBeCloseTo(27, 10);
    expect(scenario.kineticEnergyLost).toBeCloseTo(24, 10);
  });

  it('reports a momentum conservation error of essentially zero', () => {
    for (const e of [1, 0.5, 0]) {
      const scenario = buildCollisionScenario(
        setup({ massA: 3.3, velocityA: 7.1, massB: 1.2, velocityB: -4.4, restitution: e }),
      );
      expect(scenario.momentumError).toBeLessThan(1e-9);
      if (e === 1) {
        expect(Math.abs(scenario.kineticEnergyChange)).toBeLessThan(1e-9);
      } else {
        expect(scenario.kineticEnergyChange).toBeLessThan(0);
      }
    }
  });

  it('reports no collision when the objects move apart or at the same speed', () => {
    for (const patch of [
      { velocityA: -2, velocityB: 3 },
      { velocityA: 2, velocityB: 5 },
      { velocityA: 0, velocityB: 0 },
      { velocityA: -4, velocityB: -4 },
    ]) {
      const scenario = buildCollisionScenario(setup(patch));
      expect(scenario.willCollide).toBe(false);
      expect(scenario.impactTime).toBeNull();
      const mid = scenario.stateAt(0.5);
      expect(mid.collided).toBe(false);
      expect(mid.phase).toBe('before');
      expect(mid.velocityA).toBe(patch.velocityA);
      expect(mid.velocityB).toBe(patch.velocityB);
      expect(scenario.after.velocityA).toBe(patch.velocityA);
      expect(scenario.after.velocityB).toBe(patch.velocityB);
      expect(scenario.after.totalMomentum).toBeCloseTo(scenario.before.totalMomentum, 12);
      expect(scenario.endTime).toBeGreaterThan(0);
    }
  });

  it('handles a collision with A on the right of B', () => {
    const scenario = buildCollisionScenario(
      setup({ positionA: 4, velocityA: -6, positionB: -4, velocityB: 0 }),
    );
    expect(scenario.willCollide).toBe(true);
    const t = scenario.impactTime ?? 0;
    const atImpact = scenario.stateAt(t);
    expect(atImpact.xA - atImpact.xB).toBeCloseTo(scenario.radiusA + scenario.radiusB, 9);
    expect(scenario.impactX).toBeCloseTo(atImpact.xA - scenario.radiusA, 9);
    expect(scenario.after.velocityA).toBeCloseTo(0, 9);
    expect(scenario.after.velocityB).toBeCloseTo(-6, 9);
  });

  it('gives a finite end time after the impact', () => {
    const scenario = buildCollisionScenario(setup());
    const t = scenario.impactTime ?? 0;
    expect(Number.isFinite(scenario.endTime)).toBe(true);
    expect(scenario.endTime).toBeGreaterThanOrEqual(t + 0.8);
    expect(scenario.endTime).toBeLessThanOrEqual(t + 6);

    const idle = buildCollisionScenario(setup({ velocityA: 0, velocityB: 0 }));
    expect(idle.willCollide).toBe(false);
    expect(idle.endTime).toBeCloseTo(1.6, 9);
  });

  it('does not change the input params', () => {
    const params = setup();
    const copy = { ...params };
    buildCollisionScenario(params);
    expect(params).toEqual(copy);
  });
});

describe('object radius model', () => {
  it('grows with the cube root of mass so volume follows mass', () => {
    expect(objectRadius(2)).toBeGreaterThan(objectRadius(0.5));
    expect(objectRadius(20)).toBeGreaterThan(objectRadius(2));
    const base = objectRadius(0) - 0.38;
    expect(base).toBeCloseTo(0, 12);
    expect(objectRadius(8) - 0.38).toBeCloseTo(2 * (objectRadius(1) - 0.38), 12);
    expect(objectRadius(27) - 0.38).toBeCloseTo(3 * (objectRadius(1) - 0.38), 12);
  });

  it('keeps the largest objects inside the closest allowed start positions', () => {
    // Initial positions are −1.5 m and +1.5 m at the closest: a 3 m gap.
    const largestGap = 3 - 2 * objectRadius(20);
    expect(largestGap).toBeGreaterThan(0);
  });
});
