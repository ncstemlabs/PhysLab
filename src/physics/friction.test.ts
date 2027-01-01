import { describe, expect, it } from 'vitest';
import {
  APPLIED_FORCE_MAX,
  FRICTION_GRAVITY,
  FRICTION_SURFACES,
  INCLINE_ANGLE_MAX,
  advanceHorizontal,
  advanceIncline,
  analyzeHorizontal,
  analyzeIncline,
  clampAppliedForce,
  clampFrictionMass,
  clampInclineAngle,
  compareSurfaces,
  criticalAngle,
  normalizeFrictionCoefficients,
  surfaceFor,
  type HorizontalInput,
  type InclineInput,
} from './friction';

const G = FRICTION_GRAVITY;

function horizontal(patch: Partial<HorizontalInput> = {}): HorizontalInput {
  return { mass: 10, appliedForce: 40, muS: 0.5, muK: 0.3, ...patch };
}

function incline(patch: Partial<InclineInput> = {}): InclineInput {
  return { mass: 10, angleDeg: 20, muS: 0.5, muK: 0.3, ...patch };
}

describe('horizontal static friction', () => {
  it('uses N = mg and f_s(max) = μ_s N', () => {
    const forces = analyzeHorizontal(horizontal());
    expect(forces.normal).toBeCloseTo(10 * G, 10);
    expect(forces.weight).toBeCloseTo(10 * G, 10);
    expect(forces.maxStatic).toBeCloseTo(0.5 * 10 * G, 10);
    expect(forces.kineticMagnitude).toBeCloseTo(0.3 * 10 * G, 10);
  });

  it('holds below the maximum and matches static friction to the applied force', () => {
    const forces = analyzeHorizontal(horizontal({ appliedForce: 40 }));
    expect(forces.regime).toBe('static');
    expect(forces.motion).toBe('rest');
    expect(forces.friction).toBeCloseTo(-40, 10);
    expect(forces.net).toBeCloseTo(0, 10);
    expect(forces.acceleration).toBeCloseTo(0, 10);
    expect(Math.abs(forces.friction)).toBeLessThanOrEqual(forces.maxStatic);
  });

  it('stays static when the applied force equals the static limit', () => {
    const limit = 0.5 * 10 * G;
    const forces = analyzeHorizontal(horizontal({ appliedForce: limit }));
    expect(forces.regime).toBe('static');
    expect(forces.friction).toBeCloseTo(-limit, 10);
    expect(forces.net).toBeCloseTo(0, 10);
    expect(forces.acceleration).toBe(0);
  });

  it('does not move when advanced below the limit', () => {
    const state = advanceHorizontal({ position: 0, velocity: 0 }, horizontal(), 2.5);
    expect(state.position).toBe(0);
    expect(state.velocity).toBe(0);
  });

  it('handles zero applied force with no friction needed', () => {
    const forces = analyzeHorizontal(horizontal({ appliedForce: 0 }));
    expect(forces.regime).toBe('static');
    expect(forces.friction).toBe(0);
    expect(forces.net).toBe(0);
    expect(forces.acceleration).toBe(0);
    const state = advanceHorizontal({ position: 1.25, velocity: 0 }, horizontal({ appliedForce: 0 }), 1);
    expect(state).toEqual({ position: 1.25, velocity: 0 });
  });
});

describe('horizontal kinetic friction and transitions', () => {
  it('switches to kinetic friction when the applied force passes the limit', () => {
    const below = analyzeHorizontal(horizontal({ appliedForce: 49 }));
    const above = analyzeHorizontal(horizontal({ appliedForce: 49.06 }));
    expect(below.regime).toBe('static');
    expect(below.friction).toBeCloseTo(-49, 10);
    expect(above.regime).toBe('kinetic');
    expect(above.motion).toBe('starting');
    expect(above.direction).toBe(1);
    expect(above.friction).toBeCloseTo(-0.3 * 10 * G, 10);
    expect(above.friction).toBeGreaterThan(below.friction);
    expect(above.net).toBeCloseTo(49.06 - 0.3 * 10 * G, 10);
    expect(above.acceleration).toBeCloseTo(above.net / 10, 10);
  });

  it('starts moving from rest only above μ_s N and never below', () => {
    let state = { position: 0, velocity: 0 };
    let firstSlideForce: number | null = null;

    for (let force = 0; force <= 60; force += 1) {
      const inputs = horizontal({ appliedForce: force });
      const forces = analyzeHorizontal({ ...inputs, velocity: state.velocity });
      if (forces.regime === 'static') {
        expect(forces.net).toBe(0);
        expect(state.velocity).toBe(0);
      } else if (firstSlideForce === null) {
        firstSlideForce = force;
      }
      state = advanceHorizontal(state, inputs, 0.05);
    }

    // 49.05 N is the limit, so the first 1 N step above it is 50 N.
    expect(firstSlideForce).toBe(50);
    expect(state.velocity).toBeGreaterThan(0);
    expect(state.position).toBeGreaterThan(0);
  });

  it('applies kinetic friction opposite to the direction of motion', () => {
    const right = analyzeHorizontal({ ...horizontal({ appliedForce: 60 }), velocity: 2 });
    expect(right.friction).toBeCloseTo(-0.3 * 10 * G, 10);
    expect(right.net).toBeCloseTo(60 - 0.3 * 10 * G, 10);
    expect(right.acceleration).toBeCloseTo(right.net / 10, 10);

    const left = analyzeHorizontal({
      ...horizontal({ appliedForce: 20 }),
      velocity: -3,
    });
    expect(left.regime).toBe('kinetic');
    expect(left.direction).toBe(-1);
    expect(left.friction).toBeCloseTo(0.3 * 10 * G, 10);
    expect(left.net).toBeCloseTo(20 + 0.3 * 10 * G, 10);
  });

  it('accelerates a sliding block with a = F_net / m', () => {
    const inputs = horizontal({ appliedForce: 60 });
    const state = advanceHorizontal({ position: 0, velocity: 0 }, inputs, 0.5);
    const forces = analyzeHorizontal({ ...inputs, velocity: state.velocity });
    expect(forces.acceleration).toBeCloseTo((60 - 0.3 * 10 * G) / 10, 10);
    expect(state.velocity).toBeCloseTo(forces.acceleration * 0.5, 10);
    expect(state.position).toBeCloseTo(0.5 * forces.acceleration * 0.25, 10);
  });

  it('handles negative applied force: the block slides left', () => {
    const forces = analyzeHorizontal(horizontal({ appliedForce: -60 }));
    expect(forces.regime).toBe('kinetic');
    expect(forces.motion).toBe('starting');
    expect(forces.direction).toBe(-1);
    expect(forces.friction).toBeCloseTo(0.3 * 10 * G, 10);
    expect(forces.net).toBeCloseTo(-60 + 0.3 * 10 * G, 10);
    expect(forces.acceleration).toBeLessThan(0);

    const state = advanceHorizontal({ position: 0, velocity: 0 }, horizontal({ appliedForce: -60 }), 0.4);
    expect(state.velocity).toBeLessThan(0);
    expect(state.position).toBeLessThan(0);
    const moving = analyzeHorizontal({
      ...horizontal({ appliedForce: -60 }),
      velocity: state.velocity,
    });
    expect(moving.friction).toBeGreaterThan(0);
    expect(moving.acceleration).toBeCloseTo(forces.acceleration, 10);
  });

  it('decelerates and stops without reversing when the push falls below kinetic friction', () => {
    const inputs = horizontal({ appliedForce: 20 });
    const state = advanceHorizontal({ position: 0, velocity: 1.5 }, inputs, 3);
    expect(state.velocity).toBe(0);

    const stopAcceleration = (20 - 0.3 * 10 * G) / 10;
    const stopTime = 1.5 / -stopAcceleration;
    const stopPosition = 1.5 * stopTime + 0.5 * stopAcceleration * stopTime * stopTime;
    expect(state.position).toBeCloseTo(stopPosition, 6);

    // Once stopped, static friction holds because 20 N < 49.05 N.
    const later = advanceHorizontal(state, inputs, 2);
    expect(later.position).toBe(state.position);
    expect(later.velocity).toBe(0);
    const forces = analyzeHorizontal({ ...inputs, velocity: later.velocity });
    expect(forces.regime).toBe('static');
    expect(forces.friction).toBeCloseTo(-20, 10);
  });

  it('stops a free-sliding block with zero applied force and keeps it at rest', () => {
    const inputs = horizontal({ appliedForce: 0 });
    const final = advanceHorizontal({ position: 0, velocity: 3 }, inputs, 2);
    const deceleration = -(0.3 * 10 * G) / 10;
    const expectedDistance = (3 * 3) / (2 * -deceleration);
    expect(final.velocity).toBe(0);
    expect(final.position).toBeCloseTo(expectedDistance, 6);
    const later = advanceHorizontal(final, inputs, 1);
    expect(later).toEqual(final);
  });

  it('turns around and slides the other way when reverse force exceeds the static limit', () => {
    const inputs = horizontal({ appliedForce: -60 });
    const state = advanceHorizontal({ position: 0, velocity: 2 }, inputs, 1);
    expect(state.velocity).toBeLessThan(0);
    expect(state.position).toBeLessThan(0.25);
    const forces = analyzeHorizontal({ ...inputs, velocity: state.velocity });
    expect(forces.friction).toBeGreaterThan(0);
    expect(forces.acceleration).toBeCloseTo((-60 + 0.3 * 10 * G) / 10, 10);
  });
});

describe('mass and surface coefficients', () => {
  it('scales normal force and maximum static friction with mass at fixed force', () => {
    const light = analyzeHorizontal(horizontal({ mass: 5, appliedForce: 80 }));
    const mid = analyzeHorizontal(horizontal({ mass: 10, appliedForce: 80 }));
    const heavy = analyzeHorizontal(horizontal({ mass: 20, appliedForce: 80 }));

    expect(light.normal).toBeCloseTo(5 * G, 10);
    expect(mid.normal).toBeCloseTo(2 * light.normal, 10);
    expect(heavy.normal).toBeCloseTo(2 * mid.normal, 10);
    expect(mid.maxStatic).toBeCloseTo(2 * light.maxStatic, 10);
    expect(heavy.maxStatic).toBeCloseTo(2 * mid.maxStatic, 10);

    expect(light.motion).toBe('starting');
    expect(mid.motion).toBe('starting');
    expect(heavy.regime).toBe('static');
    expect(light.acceleration).toBeCloseTo((80 - 0.3 * 5 * G) / 5, 10);
    expect(mid.acceleration).toBeCloseTo((80 - 0.3 * 10 * G) / 10, 10);
    expect(heavy.acceleration).toBe(0);
    expect(light.acceleration).toBeGreaterThan(mid.acceleration);
  });

  it('handles the full allowed mass range without division by zero', () => {
    for (const mass of [0.5, 1, 12.5, 50]) {
      const forces = analyzeHorizontal(horizontal({ mass, appliedForce: 200, muS: 0.1, muK: 0.05 }));
      expect(Number.isFinite(forces.acceleration)).toBe(true);
      expect(forces.normal).toBeCloseTo(mass * G, 10);
      expect(forces.motion).toBe('starting');
      expect(forces.acceleration).toBeGreaterThan(0);
    }
    // A 50 kg block on wood holds at 200 N because the limit is above 200 N.
    const heavy = analyzeHorizontal(horizontal({ mass: 50, appliedForce: 200 }));
    expect(heavy.regime).toBe('static');
    expect(heavy.acceleration).toBe(0);
    // Values outside the range are clamped, never allowed to divide by zero.
    expect(clampFrictionMass(0)).toBe(0.5);
    expect(clampFrictionMass(500)).toBe(50);
    expect(Number.isFinite(analyzeHorizontal(horizontal({ mass: 0 })).acceleration)).toBe(true);
  });

  it('has documented surface presets with μ_s ≥ μ_k', () => {
    expect(FRICTION_SURFACES.map((surface) => surface.id)).toEqual([
      'ice',
      'wood',
      'concrete',
      'rubber',
      'steel',
    ]);
    for (const surface of FRICTION_SURFACES) {
      expect(surface.muS).toBeGreaterThan(0);
      expect(surface.muS).toBeGreaterThanOrEqual(surface.muK);
      expect(surface.muK).toBeGreaterThanOrEqual(0);
      expect(surface.note.length).toBeGreaterThan(10);
    }
    expect(surfaceFor('ice').muS).toBe(0.1);
    expect(surfaceFor('not-a-surface').id).toBe('wood');
  });

  it('gives different friction, acceleration and motion on each surface', () => {
    const rows = compareSurfaces(10, 80);
    const byId = Object.fromEntries(rows.map((row) => [row.surface.id, row]));

    expect(byId.ice.moves).toBe(true);
    expect(byId.wood.moves).toBe(true);
    expect(byId.concrete.moves).toBe(true);
    expect(byId.rubber.moves).toBe(false);
    expect(byId.steel.moves).toBe(true);

    expect(byId.ice.dynamics.maxStatic).toBeCloseTo(0.1 * 10 * G, 10);
    expect(byId.wood.dynamics.maxStatic).toBeCloseTo(0.5 * 10 * G, 10);
    expect(byId.rubber.dynamics.maxStatic).toBeCloseTo(1.0 * 10 * G, 10);
    expect(byId.ice.dynamics.acceleration).toBeCloseTo((80 - 0.03 * 10 * G) / 10, 10);
    expect(byId.wood.dynamics.acceleration).toBeCloseTo((80 - 0.3 * 10 * G) / 10, 10);
    expect(byId.rubber.dynamics.acceleration).toBe(0);
    expect(byId.rubber.dynamics.friction).toBeCloseTo(-80, 10);
  });

  it('honours custom coefficients and clamps impossible values', () => {
    const grip = analyzeHorizontal({ mass: 10, appliedForce: 50, muS: 0.6, muK: 0.2 });
    expect(grip.regime).toBe('static');
    expect(grip.maxStatic).toBeCloseTo(0.6 * 10 * G, 10);
    expect(grip.friction).toBeCloseTo(-50, 10);

    const slip = analyzeHorizontal({ mass: 10, appliedForce: 50, muS: 0.4, muK: 0.2 });
    expect(slip.regime).toBe('kinetic');
    expect(slip.maxStatic).toBeCloseTo(0.4 * 10 * G, 10);
    expect(slip.kineticMagnitude).toBeCloseTo(0.2 * 10 * G, 10);
    expect(slip.acceleration).toBeCloseTo((50 - 0.2 * 10 * G) / 10, 10);

    expect(normalizeFrictionCoefficients(-1, -1)).toEqual({ muS: 0, muK: 0 });
    expect(normalizeFrictionCoefficients(5, 5)).toEqual({ muS: 1.5, muK: 1.5 });
    const flipped = normalizeFrictionCoefficients(0.3, 0.9);
    expect(flipped.muS).toBeCloseTo(0.3, 12);
    expect(flipped.muK).toBeCloseTo(0.3, 12);
    const nonFinite = normalizeFrictionCoefficients(Number.NaN, Number.POSITIVE_INFINITY);
    expect(nonFinite).toEqual({ muS: 0, muK: 0 });

    expect(clampAppliedForce(999)).toBe(APPLIED_FORCE_MAX);
    expect(clampAppliedForce(-999)).toBe(-200);
    expect(clampAppliedForce(APPLIED_FORCE_MAX)).toBe(200);
    expect(clampAppliedForce(Number.NaN)).toBe(0);
  });
});

describe('inclined plane equilibrium and critical angle', () => {
  it('resolves weight into mg sin θ along the slope and mg cos θ into it', () => {
    const forces = analyzeIncline(incline({ angleDeg: 20 }));
    const rad = (20 * Math.PI) / 180;
    expect(forces.parallel).toBeCloseTo(10 * G * Math.sin(rad), 10);
    expect(forces.perpendicular).toBeCloseTo(10 * G * Math.cos(rad), 10);
    expect(forces.normal).toBeCloseTo(forces.perpendicular, 12);
    expect(forces.gravityParallel).toBeCloseTo(-forces.parallel, 12);
    expect(forces.parallel ** 2 + forces.perpendicular ** 2).toBeCloseTo((10 * G) ** 2, 8);
  });

  it('stays stationary below the critical angle with static friction uphill', () => {
    const forces = analyzeIncline(incline({ angleDeg: 20 }));
    expect(forces.regime).toBe('static');
    expect(forces.motion).toBe('rest');
    expect(forces.staticConditionHolds).toBe(true);
    expect(forces.friction).toBeCloseTo(forces.parallel, 10);
    expect(forces.friction).toBeGreaterThan(0);
    expect(forces.net).toBe(0);
    expect(forces.acceleration).toBe(0);
    expect(forces.parallel).toBeLessThanOrEqual(forces.maxStatic);

    const state = advanceIncline({ position: 0, velocity: 0 }, incline({ angleDeg: 20 }), 4);
    expect(state).toEqual({ position: 0, velocity: 0 });
  });

  it('is stationary on a flat slope with zero friction needed', () => {
    const forces = analyzeIncline(incline({ angleDeg: 0 }));
    expect(forces.parallel).toBeCloseTo(0, 12);
    expect(forces.normal).toBeCloseTo(10 * G, 10);
    expect(forces.friction).toBeCloseTo(0, 12);
    expect(forces.regime).toBe('static');
    expect(forces.acceleration).toBe(0);
  });

  it('uses tan(θ_critical) = μ_s for the critical angle', () => {
    expect(criticalAngle(0.5)).toBeCloseTo(26.565051177, 6);
    expect(criticalAngle(0.1)).toBeCloseTo(5.710593137, 6);
    expect(criticalAngle(1)).toBeCloseTo(45, 9);
    expect(criticalAngle(0)).toBe(0);

    const justBelow = analyzeIncline(incline({ angleDeg: 26.5 }));
    expect(justBelow.regime).toBe('static');
    expect(justBelow.staticConditionHolds).toBe(true);
    expect(justBelow.parallel).toBeLessThanOrEqual(justBelow.maxStatic);

    const justAbove = analyzeIncline(incline({ angleDeg: 27 }));
    expect(justAbove.regime).toBe('kinetic');
    expect(justAbove.staticConditionHolds).toBe(false);
    expect(justAbove.parallel).toBeGreaterThan(justAbove.maxStatic);
    expect(justAbove.tanTheta).toBeGreaterThan(0.5);
  });

  it('reports the critical angle for each surface preset', () => {
    const expected: Record<string, number> = {
      ice: (Math.atan(0.1) * 180) / Math.PI,
      wood: (Math.atan(0.5) * 180) / Math.PI,
      concrete: (Math.atan(0.8) * 180) / Math.PI,
      rubber: 45,
      steel: (Math.atan(0.6) * 180) / Math.PI,
    };
    for (const surface of FRICTION_SURFACES) {
      const forces = analyzeIncline({
        mass: 10,
        angleDeg: 20,
        muS: surface.muS,
        muK: surface.muK,
      });
      expect(forces.criticalAngleDeg).toBeCloseTo(expected[surface.id], 8);
      expect(forces.criticalAngleDeg).toBeLessThanOrEqual(INCLINE_ANGLE_MAX);
    }
  });

  it('keeps every preset stationary at exactly its critical angle in the ideal model', () => {
    for (const surface of FRICTION_SURFACES) {
      const atCritical = analyzeIncline({
        mass: 10,
        angleDeg: criticalAngle(surface.muS),
        muS: surface.muS,
        muK: surface.muK,
      });
      expect(atCritical.staticConditionHolds).toBe(true);
      expect(atCritical.regime).toBe('static');
      expect(atCritical.acceleration).toBe(0);
    }
  });
});

describe('inclined plane sliding', () => {
  it('accelerates down the slope when the angle is above critical', () => {
    const inputs = incline({ angleDeg: 30 });
    const forces = analyzeIncline(inputs);
    const rad = (30 * Math.PI) / 180;
    expect(forces.regime).toBe('kinetic');
    expect(forces.motion).toBe('starting');
    expect(forces.direction).toBe(-1);
    expect(forces.friction).toBeGreaterThan(0);
    expect(forces.friction).toBeCloseTo(0.3 * 10 * G * Math.cos(rad), 10);
    expect(forces.net).toBeCloseTo(-10 * G * Math.sin(rad) + forces.friction, 10);
    expect(forces.acceleration).toBeLessThan(0);
    expect(forces.acceleration).toBeCloseTo(-G * (Math.sin(rad) - 0.3 * Math.cos(rad)), 10);
  });

  it('starts from rest and moves down the slope with constant acceleration', () => {
    const inputs = incline({ angleDeg: 30 });
    const forces = analyzeIncline(inputs);
    const state = advanceIncline({ position: 0, velocity: 0 }, inputs, 0.5);
    expect(state.velocity).toBeCloseTo(forces.acceleration * 0.5, 10);
    expect(state.position).toBeCloseTo(0.5 * forces.acceleration * 0.25, 10);
    expect(state.velocity).toBeLessThan(0);
    expect(state.position).toBeLessThan(0);

    const moving = analyzeIncline({ ...inputs, velocity: state.velocity });
    expect(moving.regime).toBe('kinetic');
    expect(moving.friction).toBeCloseTo(forces.friction, 10);
    expect(moving.acceleration).toBeCloseTo(forces.acceleration, 10);
  });

  it('opposes upward motion with both kinetic friction and gravity pointing downhill', () => {
    const inputs = incline({ angleDeg: 30 });
    const rad = (30 * Math.PI) / 180;
    const up = analyzeIncline({ ...inputs, velocity: 2 });
    expect(up.direction).toBe(1);
    expect(up.regime).toBe('kinetic');
    expect(up.friction).toBeLessThan(0);
    expect(up.friction).toBeCloseTo(-0.3 * 10 * G * Math.cos(rad), 10);
    expect(up.net).toBeCloseTo(-10 * G * Math.sin(rad) - 0.3 * 10 * G * Math.cos(rad), 10);
    expect(up.acceleration).toBeCloseTo(-G * (Math.sin(rad) + 0.3 * Math.cos(rad)), 10);

    // It slows on the way up, stops, then slides back down this steep slope.
    const stopped = advanceIncline({ position: 0, velocity: 2 }, inputs, 0.25);
    expect(stopped.velocity).toBeLessThan(2);
    expect(stopped.position).toBeGreaterThan(0);
    const later = advanceIncline({ position: 0, velocity: 2 }, inputs, 4);
    expect(later.velocity).toBeLessThan(0);
    expect(later.position).toBeLessThan(0);
  });

  it('stops upward motion on a gentle slope and then holds', () => {
    const inputs = incline({ angleDeg: 20 });
    const later = advanceIncline({ position: 0, velocity: 2 }, inputs, 4);
    expect(later.velocity).toBe(0);
    expect(later.position).toBeGreaterThan(0);
    const atRest = analyzeIncline({ ...inputs, velocity: later.velocity });
    expect(atRest.regime).toBe('static');
    expect(atRest.friction).toBeCloseTo(atRest.parallel, 10);
    const afterHold = advanceIncline(later, inputs, 2);
    expect(afterHold).toEqual(later);
  });

  it('uses the kinetic coefficient below the static limit while sliding', () => {
    // At 45° on wood, tan θ = 1 > 0.5 so the block slides; friction uses μ_k = 0.3.
    const forces = analyzeIncline(incline({ angleDeg: 45 }));
    const rad = Math.PI / 4;
    expect(forces.friction).toBeCloseTo(0.3 * 10 * G * Math.cos(rad), 10);
    expect(forces.kineticMagnitude).toBeCloseTo(0.3 * 10 * G * Math.cos(rad), 10);
    expect(forces.maxStatic).toBeCloseTo(0.5 * 10 * G * Math.cos(rad), 10);
    expect(forces.acceleration).toBeCloseTo(-G * (Math.sin(rad) - 0.3 * Math.cos(rad)), 10);
  });

  it('clamps the angle to the supported 0…60° range', () => {
    expect(clampInclineAngle(-10)).toBe(0);
    expect(clampInclineAngle(85)).toBe(INCLINE_ANGLE_MAX);
    const forces = analyzeIncline(incline({ angleDeg: 85 }));
    expect(forces.angleDeg).toBe(60);
    expect(Number.isFinite(forces.acceleration)).toBe(true);
  });
});

describe('force balance and numerical safety', () => {
  it('balances horizontal forces at rest and while sliding', () => {
    const staticForces = analyzeHorizontal(horizontal({ appliedForce: 40 }));
    expect(staticForces.appliedForce + staticForces.friction).toBeCloseTo(0, 10);
    expect(staticForces.normal - staticForces.weight).toBeCloseTo(0, 10);
    expect(staticForces.net).toBeCloseTo(0, 10);
    expect(staticForces.net).toBeCloseTo(staticForces.mass * staticForces.acceleration, 10);

    const sliding = analyzeHorizontal({ ...horizontal({ appliedForce: 60 }), velocity: 1 });
    expect(sliding.appliedForce + sliding.friction).toBeCloseTo(sliding.net, 10);
    expect(sliding.net).toBeCloseTo(sliding.mass * sliding.acceleration, 10);
    expect(sliding.normal - sliding.weight).toBeCloseTo(0, 10);
  });

  it('balances vertical and along-slope forces on an incline', () => {
    const held = analyzeIncline(incline({ angleDeg: 20 }));
    expect(held.gravityParallel + held.friction).toBeCloseTo(0, 10);
    expect(held.normal - held.perpendicular).toBeCloseTo(0, 10);
    expect(held.net).toBeCloseTo(0, 10);

    const sliding = analyzeIncline(incline({ angleDeg: 30 }));
    expect(sliding.gravityParallel + sliding.friction).toBeCloseTo(sliding.net, 10);
    expect(sliding.net).toBeCloseTo(sliding.mass * sliding.acceleration, 10);
    expect(sliding.normal - sliding.perpendicular).toBeCloseTo(0, 10);
    expect(sliding.parallel ** 2 + sliding.perpendicular ** 2).toBeCloseTo(sliding.weight ** 2, 8);
  });

  it('returns a static state unchanged for zero or negative time steps', () => {
    const state = { position: 2.5, velocity: -1.25 };
    expect(advanceHorizontal(state, horizontal({ appliedForce: 60 }), 0)).toEqual(state);
    expect(advanceHorizontal(state, horizontal({ appliedForce: 60 }), -0.5)).toEqual(state);
    expect(advanceIncline(state, incline({ angleDeg: 30 }), 0)).toEqual(state);
    expect(advanceIncline(state, incline({ angleDeg: 30 }), -1)).toEqual(state);
  });

  it('returns finite values for non-finite inputs', () => {
    const weird = analyzeHorizontal({
      mass: Number.NaN,
      appliedForce: Number.POSITIVE_INFINITY,
      muS: Number.POSITIVE_INFINITY,
      muK: Number.NaN,
      velocity: Number.NaN,
    });
    expect(Number.isFinite(weird.normal)).toBe(true);
    expect(Number.isFinite(weird.friction)).toBe(true);
    expect(Number.isFinite(weird.acceleration)).toBe(true);
    expect(Number.isFinite(weird.maxStatic)).toBe(true);

    const slope = analyzeIncline({
      mass: 10,
      angleDeg: Number.NaN,
      muS: 0.5,
      muK: 0.3,
      velocity: Number.POSITIVE_INFINITY,
    });
    expect(Number.isFinite(slope.acceleration)).toBe(true);
    expect(Number.isFinite(slope.normal)).toBe(true);
    expect(slope.angleDeg).toBe(0);
  });

  it('keeps a block at rest after many small simulation steps below the limit', () => {
    let state = { position: 0, velocity: 0 };
    for (let i = 0; i < 600; i += 1) {
      state = advanceHorizontal(state, horizontal({ appliedForce: 49 }), 1 / 60);
      expect(state.velocity).toBe(0);
      expect(state.position).toBe(0);
    }
  });

  it('stops cleanly without jitter or reversal for many small steps', () => {
    const inputs = horizontal({ appliedForce: 10 });
    let state = { position: 0, velocity: 5 };
    for (let i = 0; i < 600; i += 1) {
      state = advanceHorizontal(state, inputs, 1 / 60);
    }
    expect(state.velocity).toBe(0);
    expect(Number.isFinite(state.position)).toBe(true);
    expect(state.position).toBeGreaterThan(0);
    const rest = analyzeHorizontal({ ...inputs, velocity: state.velocity });
    expect(rest.regime).toBe('static');
    expect(rest.friction).toBeCloseTo(-10, 10);
  });
});
