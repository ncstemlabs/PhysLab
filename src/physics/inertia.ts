/**
 * Inertia — Newton's first law on a horizontal track.
 *
 * MODEL
 * -----
 * A cart of mass m sits on a horizontal track. The applied force F is signed:
 * positive points right, negative points left. The track has a coefficient of
 * friction μ. The normal force is N = m·g, so the largest friction force is
 * f_max = μ·N = μ·m·g.
 *
 *   at rest, |F| <= f_max   →  static friction balances F, net force 0
 *   at rest, |F| >  f_max   →  the cart starts to move
 *   moving                  →  kinetic friction opposes the velocity
 *
 *   ΣF = F + f_friction
 *   a  = ΣF / m
 *
 * The motion is integrated with the exact constant-acceleration equations.
 * When friction would reverse the velocity inside a step, the cart is stopped
 * at the exact time and the rest of the step is solved again. Nothing is
 * damped by hand: with μ = 0 and F = 0 the velocity stays constant forever.
 */

import { STANDARD_GRAVITY } from './gravity';

export const INERTIA_MASS_MIN = 0.5;
export const INERTIA_MASS_MAX = 50;
export const APPLIED_FORCE_MAX = 40;
export const FRICTION_MIN = 0;
export const FRICTION_MAX = 0.8;
export const INITIAL_SPEED_MAX = 10;

const EPSILON = 1e-9;

export type ForceDirection = 'right' | 'left';

export interface InertiaParams {
  /** Mass in kilograms. */
  mass: number;
  /** Signed applied force in newtons; positive points right. */
  appliedForce: number;
  /** Coefficient of friction μ, dimensionless. */
  friction: number;
  /** Gravitational acceleration used for the normal force, in m/s². */
  gravity?: number;
}

export interface InertiaState {
  /** Simulated time in seconds. */
  time: number;
  /** Position along the track in metres; positive points right. */
  position: number;
  /** Signed velocity in m/s; positive points right. */
  velocity: number;
}

export interface InertiaForces {
  /** Signed applied force, in newtons. */
  appliedForce: number;
  /** Normal force N = m·g, in newtons. */
  normalForce: number;
  /** Largest available friction force μ·N, in newtons. */
  maxFriction: number;
  /** Signed friction force in newtons. */
  frictionForce: number;
  /** Signed net force ΣF in newtons. */
  netForce: number;
  /** Signed acceleration a = ΣF/m in m/s². */
  acceleration: number;
  /** True when the cart is not moving. */
  atRest: boolean;
}

export type MotionState = 'at-rest' | 'constant-velocity' | 'accelerating' | 'decelerating';

/** N = m·g. */
export function normalForce(mass: number, gravity = STANDARD_GRAVITY): number {
  return Math.max(mass, 0) * Math.max(gravity, 0);
}

/** f_max = μ·m·g. */
export function maxFriction(
  mass: number,
  friction: number,
  gravity = STANDARD_GRAVITY,
): number {
  return Math.max(friction, 0) * normalForce(mass, gravity);
}

/** Forces and acceleration for the current state. */
export function forcesAt(state: InertiaState, params: InertiaParams): InertiaForces {
  const mass = Math.max(params.mass, 1e-6);
  const gravity = params.gravity ?? STANDARD_GRAVITY;
  const limit = maxFriction(mass, params.friction, gravity);
  const applied = params.appliedForce;
  const atRest = Math.abs(state.velocity) < EPSILON;

  let frictionForce: number;
  if (atRest) {
    // Static friction cancels the applied force up to its limit.
    frictionForce = Math.abs(applied) <= limit ? -applied : -Math.sign(applied) * limit;
  } else {
    // Kinetic friction always opposes the velocity.
    frictionForce = -Math.sign(state.velocity) * limit;
  }

  const netForce = applied + frictionForce;
  return {
    appliedForce: applied,
    normalForce: normalForce(mass, gravity),
    maxFriction: limit,
    frictionForce,
    netForce,
    acceleration: netForce / mass,
    atRest,
  };
}

/**
 * Advance the cart by `dt` seconds with the exact constant-acceleration
 * solution. The returned state is new; the input is not changed.
 */
export function advance(state: InertiaState, params: InertiaParams, dt: number): InertiaState {
  const mass = Math.max(params.mass, 1e-6);
  const gravity = params.gravity ?? STANDARD_GRAVITY;
  const limit = maxFriction(mass, params.friction, gravity);
  const applied = params.appliedForce;

  let time = Math.max(state.time, 0);
  let position = state.position;
  let velocity = state.velocity;
  let remaining = Math.max(dt, 0);

  // At most two passes are needed: one to stop the cart, one to restart it.
  for (let pass = 0; pass < 4 && remaining > 0; pass += 1) {
    const atRest = Math.abs(velocity) < EPSILON;
    const net = atRest
      ? Math.abs(applied) <= limit
        ? 0
        : applied - Math.sign(applied) * limit
      : applied - Math.sign(velocity) * limit;
    const acceleration = net / mass;

    if (atRest && Math.abs(net) < EPSILON) {
      time += remaining;
      break;
    }

    if (Math.abs(acceleration) < EPSILON) {
      position += velocity * remaining;
      time += remaining;
      break;
    }

    const stopIn = -velocity / acceleration;
    if (!atRest && stopIn > 0 && stopIn < remaining) {
      position += velocity * stopIn + 0.5 * acceleration * stopIn * stopIn;
      time += stopIn;
      velocity = 0;
      remaining -= stopIn;
      continue;
    }

    position += velocity * remaining + 0.5 * acceleration * remaining * remaining;
    velocity += acceleration * remaining;
    time += remaining;
    remaining = 0;
  }

  return { time, position, velocity };
}

/** A short description of the current motion, used by the interface. */
export function motionState(state: InertiaState, params: InertiaParams): MotionState {
  const forces = forcesAt(state, params);
  if (Math.abs(state.velocity) < EPSILON) {
    return Math.abs(forces.netForce) < EPSILON ? 'at-rest' : 'accelerating';
  }
  if (Math.abs(forces.acceleration) < EPSILON) return 'constant-velocity';
  return forces.acceleration * state.velocity > 0 ? 'accelerating' : 'decelerating';
}

/**
 * Stopping distance for a cart that is only slowed by friction:
 * d = v² / (2·μ·g). Returns Infinity on a frictionless track.
 */
export function stoppingDistance(
  speed: number,
  friction: number,
  gravity = STANDARD_GRAVITY,
): number {
  const mu = Math.max(friction, 0);
  if (mu === 0) return Number.POSITIVE_INFINITY;
  return (Math.max(speed, 0) ** 2) / (2 * mu * Math.max(gravity, 0));
}

/** Stopping time for a cart that is only slowed by friction: t = v / (μ·g). */
export function stoppingTime(
  speed: number,
  friction: number,
  gravity = STANDARD_GRAVITY,
): number {
  const mu = Math.max(friction, 0);
  if (mu === 0) return Number.POSITIVE_INFINITY;
  return Math.max(speed, 0) / (mu * Math.max(gravity, 0));
}
