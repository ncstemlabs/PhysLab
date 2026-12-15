import { describe, expect, it } from 'vitest';
import {
  advance,
  forcesAt,
  maxFriction,
  motionState,
  normalForce,
  stoppingDistance,
  stoppingTime,
  type InertiaParams,
  type InertiaState,
} from './inertia';

const atRest = (position = 0): InertiaState => ({ time: 0, position, velocity: 0 });
const params = (patch: Partial<InertiaParams> = {}): InertiaParams => ({
  mass: 2,
  appliedForce: 0,
  friction: 0,
  ...patch,
});

/** Advance in small steps, like the simulator does. */
function run(state: InertiaState, p: InertiaParams, duration: number, dt = 1 / 240): InertiaState {
  let current = state;
  const steps = Math.round(duration / dt);
  for (let step = 0; step < steps; step += 1) current = advance(current, p, dt);
  return current;
}

describe('normal force and friction limit', () => {
  it('uses N = mg', () => {
    expect(normalForce(2, 9.81)).toBeCloseTo(19.62, 9);
    expect(normalForce(10, 9.81)).toBeCloseTo(98.1, 9);
  });

  it('uses f_max = μmg', () => {
    expect(maxFriction(2, 0.2, 9.81)).toBeCloseTo(3.924, 9);
    expect(maxFriction(2, 0, 9.81)).toBe(0);
  });
});

describe('Scenario A — an object at rest', () => {
  it('stays at rest with no applied force', () => {
    const p = params({ friction: 0.2 });
    const end = run(atRest(), p, 5);
    expect(end.position).toBe(0);
    expect(end.velocity).toBe(0);
    expect(end.time).toBeCloseTo(5, 6);
    expect(motionState(end, p)).toBe('at-rest');
  });

  it('stays at rest when the applied force is below static friction', () => {
    const p = params({ friction: 0.3, appliedForce: 4 });
    // f_max = 0.3 · 2 · 9.81 = 5.886 N, so 4 N cannot move the cart.
    const end = run(atRest(), p, 3);
    expect(end.position).toBe(0);
    expect(end.velocity).toBe(0);
    expect(forcesAt(end, p).netForce).toBeCloseTo(0, 9);
    expect(forcesAt(end, p).frictionForce).toBeCloseTo(-4, 9);
  });

  it('starts moving when the applied force passes the static limit', () => {
    const p = params({ friction: 0.3, appliedForce: 8 });
    const end = run(atRest(), p, 1);
    const acceleration = (8 - 5.886) / 2;
    expect(end.velocity).toBeCloseTo(acceleration, 6);
    expect(end.position).toBeCloseTo(0.5 * acceleration, 6);
    expect(motionState(end, p)).toBe('accelerating');
  });
});

describe('Scenario B — constant velocity', () => {
  it('keeps a constant velocity with no force and no friction', () => {
    const p = params();
    const start: InertiaState = { time: 0, position: 0, velocity: 6 };
    const end = run(start, p, 4);
    expect(end.velocity).toBeCloseTo(6, 9);
    expect(end.position).toBeCloseTo(24, 6);
    expect(motionState(end, p)).toBe('constant-velocity');
  });

  it('does not add artificial damping', () => {
    const p = params();
    let state: InertiaState = { time: 0, position: 0, velocity: 3 };
    for (let step = 0; step < 2400; step += 1) state = advance(state, p, 1 / 240);
    expect(state.velocity).toBeCloseTo(3, 9);
  });
});

describe('Scenario C — applied force', () => {
  it('uses a = F/m on a frictionless track', () => {
    const p = params({ appliedForce: 10 });
    const end = run(atRest(), p, 2);
    expect(end.velocity).toBeCloseTo(10, 6);
    expect(end.position).toBeCloseTo(10, 6);
    expect(forcesAt(end, p).acceleration).toBeCloseTo(5, 9);
    expect(forcesAt(end, p).netForce).toBeCloseTo(10, 9);
  });

  it('points left for a negative applied force', () => {
    const p = params({ appliedForce: -10 });
    const end = run(atRest(), p, 1);
    expect(end.velocity).toBeCloseTo(-5, 6);
    expect(end.position).toBeCloseTo(-2.5, 6);
  });

  it('obeys ΣF = ma at every state', () => {
    const p = params({ appliedForce: 7, friction: 0.12, mass: 3.5 });
    const state: InertiaState = { time: 0, position: 0, velocity: 2 };
    const forces = forcesAt(state, p);
    expect(forces.netForce).toBeCloseTo(p.appliedForce + forces.frictionForce, 9);
    expect(forces.acceleration).toBeCloseTo(forces.netForce / p.mass, 9);
  });
});

describe('Scenario D — different masses', () => {
  it('accelerates a heavier cart less under the same force', () => {
    const light = params({ mass: 2, appliedForce: 12 });
    const heavy = params({ mass: 8, appliedForce: 12 });
    const lightEnd = run(atRest(), light, 2);
    const heavyEnd = run(atRest(), heavy, 2);
    expect(lightEnd.velocity).toBeCloseTo(12, 6);
    expect(heavyEnd.velocity).toBeCloseTo(3, 6);
    expect(lightEnd.velocity / heavyEnd.velocity).toBeCloseTo(4, 6);
  });

  it('gives the same acceleration when force scales with mass', () => {
    const light = params({ mass: 2, appliedForce: 4 });
    const heavy = params({ mass: 8, appliedForce: 16 });
    expect(forcesAt(atRest(), light).acceleration).toBeCloseTo(
      forcesAt(atRest(), heavy).acceleration,
      9,
    );
  });
});

describe('Scenario E — friction', () => {
  it('slows a cart with no applied force', () => {
    const p = params({ friction: 0.2 });
    const start: InertiaState = { time: 0, position: 0, velocity: 10 };
    const end = run(start, p, 1);
    expect(end.velocity).toBeCloseTo(10 - 0.2 * 9.81, 6);
    expect(motionState(end, p)).toBe('decelerating');
  });

  it('stops at the analytic time and distance', () => {
    const p = params({ friction: 0.2 });
    const start: InertiaState = { time: 0, position: 0, velocity: 10 };
    const stopTime = stoppingTime(10, 0.2);
    const atStop = run(start, p, stopTime);
    expect(Math.abs(atStop.velocity)).toBeLessThan(0.01);
    expect(atStop.position).toBeCloseTo(stoppingDistance(10, 0.2), 3);

    const end = run(start, p, stopTime + 2);
    expect(end.velocity).toBe(0);
    expect(end.position).toBeCloseTo(stoppingDistance(10, 0.2), 4);
    expect(motionState(end, p)).toBe('at-rest');
  });

  it('stops sooner with more friction', () => {
    const low = params({ friction: 0.05 });
    const high = params({ friction: 0.3 });
    const start: InertiaState = { time: 0, position: 0, velocity: 8 };
    const lowEnd = run(start, low, 20);
    const highEnd = run(start, high, 20);
    expect(highEnd.position).toBeLessThan(lowEnd.position);
    expect(stoppingTime(8, 0.3)).toBeLessThan(stoppingTime(8, 0.05));
  });

  it('stops and then reverses when the applied force is large enough', () => {
    const p = params({ friction: 0.1, appliedForce: -20 });
    const start: InertiaState = { time: 0, position: 0, velocity: 5 };
    const end = run(start, p, 2);
    expect(end.velocity).toBeLessThan(0);
    expect(end.position).toBeLessThan(5 * 2);
  });

  it('keeps a pushed cart at constant velocity when friction balances the push', () => {
    // f_max = 0.2 · 2 · 9.81 = 3.924 N. A 3.924 N push exactly balances it.
    const p = params({ friction: 0.2, appliedForce: 3.924 });
    const start: InertiaState = { time: 0, position: 0, velocity: 4 };
    const end = run(start, p, 3);
    expect(end.velocity).toBeCloseTo(4, 6);
    expect(end.position).toBeCloseTo(12, 5);
    expect(motionState(end, p)).toBe('constant-velocity');
  });
});

describe('integration accuracy', () => {
  it('matches the closed-form solution for constant acceleration', () => {
    const p = params({ appliedForce: 9, mass: 3 });
    const dt = 1 / 240;
    const end = run(atRest(), p, 3, dt);
    expect(end.velocity).toBeCloseTo(9, 6);
    expect(end.position).toBeCloseTo(13.5, 5);
  });

  it('clamps a negative time step', () => {
    const state: InertiaState = { time: 2, position: 4, velocity: 1 };
    expect(advance(state, params(), -1)).toEqual(state);
  });

  it('does not change the input state', () => {
    const state: InertiaState = { time: 0, position: 0, velocity: 2 };
    advance(state, params({ appliedForce: 5 }), 1);
    expect(state).toEqual({ time: 0, position: 0, velocity: 2 });
  });
});

describe('motion descriptions', () => {
  it('labels each state', () => {
    const frictionless = params();
    expect(motionState(atRest(), frictionless)).toBe('at-rest');
    expect(motionState({ time: 0, position: 0, velocity: 3 }, frictionless)).toBe(
      'constant-velocity',
    );
    expect(motionState(atRest(), params({ appliedForce: 5 }))).toBe('accelerating');
    expect(motionState({ time: 0, position: 0, velocity: 3 }, params({ friction: 0.2 }))).toBe(
      'decelerating',
    );
  });
});
