/**
 * Gravity — idealised free fall.
 *
 * COORDINATE CONVENTION
 * ---------------------
 * Heights are measured in metres above ground level: y = 0 is the ground and
 * y grows upward. Gravity pulls downward, so the acceleration vector is
 * (0, -g) with g >= 0. The initial velocity is a downward speed
 * (`initialVelocity`, >= 0), which means the object starts at rest or moves
 * toward the ground. Its signed vertical component is therefore -u.
 *
 * FREE-FALL EQUATIONS (u >= 0, g >= 0, t >= 0, air resistance ignored)
 * -------------------------------------------------------------------
 *   downward displacement  s(t) = u·t + ½·g·t²
 *   height above ground    y(t) = y₀ - s(t)
 *   downward velocity      v(t) = u + g·t
 *   weight                 F = m·g
 *   fall time              t_f = (-u + √(u² + 2·g·y₀)) / g
 *
 * Mass does not appear in the motion equations. That is the whole point of
 * idealised free fall: mass changes weight, not acceleration.
 */

export interface GravityPreset {
  id: 'earth' | 'moon' | 'mars' | 'jupiter';
  name: string;
  gravity: number;
  note: string;
}

/** Mean surface gravitational accelerations in m/s². */
export const GRAVITY_PRESETS: readonly GravityPreset[] = [
  { id: 'earth', name: 'Earth', gravity: 9.81, note: 'Mean sea level' },
  { id: 'moon', name: 'Moon', gravity: 1.62, note: 'Surface' },
  { id: 'mars', name: 'Mars', gravity: 3.71, note: 'Surface' },
  { id: 'jupiter', name: 'Jupiter', gravity: 24.79, note: 'Cloud tops (1 bar)' },
];

export const STANDARD_GRAVITY = 9.81;

/** Allowed ranges for the simulator inputs. */
export const GRAVITY_MIN = 0.5;
export const GRAVITY_MAX = 30;
export const HEIGHT_MIN = 1;
export const HEIGHT_MAX = 60;
export const MASS_MIN = 0.1;
export const MASS_MAX = 100;
export const INITIAL_VELOCITY_MAX = 30;

export interface FallConditions {
  /** Starting height above ground, in metres. */
  startHeight: number;
  /** Gravitational acceleration magnitude, in m/s². */
  gravity: number;
  /** Initial downward speed, in m/s. */
  initialVelocity: number;
}

/** s(t) = u·t + ½·g·t², measured downward from the release point (metres). */
export function downwardDisplacement(
  time: number,
  gravity: number,
  initialVelocity: number,
): number {
  const t = clampMin(time, 0);
  const g = clampMin(gravity, 0);
  const u = clampMin(initialVelocity, 0);
  return u * t + 0.5 * g * t * t;
}

/** Height above ground in metres. Cannot go below ground level. */
export function heightAt(time: number, conditions: FallConditions): number {
  const { startHeight, gravity, initialVelocity } = conditions;
  const remaining = startHeight - downwardDisplacement(time, gravity, initialVelocity);
  return clampMin(remaining, 0);
}

/** Downward speed in m/s: v(t) = u + g·t. */
export function speedAt(time: number, conditions: FallConditions): number {
  const t = clampMin(time, 0);
  return clampMin(conditions.initialVelocity, 0) + clampMin(conditions.gravity, 0) * t;
}

/** Weight in newtons: F = m·g. */
export function weight(mass: number, gravity: number): number {
  return clampMin(mass, 0) * clampMin(gravity, 0);
}

/**
 * Analytic time until the object reaches the ground (seconds).
 * Returns Infinity for the degenerate case g = 0 and u = 0, where the object
 * never falls.
 */
export function fallTime(conditions: FallConditions): number {
  const y0 = clampMin(conditions.startHeight, 0);
  const g = clampMin(conditions.gravity, 0);
  const u = clampMin(conditions.initialVelocity, 0);

  if (y0 === 0) return 0;
  if (g === 0) return u === 0 ? Number.POSITIVE_INFINITY : y0 / u;
  return (-u + Math.sqrt(u * u + 2 * g * y0)) / g;
}

export interface FallSample {
  /** Clamped simulation time used for this sample (seconds). */
  time: number;
  /** Height above ground (metres). */
  height: number;
  /** Downward speed (m/s). */
  speed: number;
  /** True once the object has reached the ground. */
  landed: boolean;
}

/** Full kinematic state at a given elapsed time. */
export function sampleFall(time: number, conditions: FallConditions): FallSample {
  const duration = fallTime(conditions);
  const t = clampMin(time, 0);
  const landed = Number.isFinite(duration) && t >= duration;
  const timeAtGround = landed ? duration : t;
  return {
    time: timeAtGround,
    // The object rests on the ground, so height is exactly zero after impact.
    height: landed ? 0 : heightAt(timeAtGround, conditions),
    speed: speedAt(timeAtGround, conditions),
    landed,
  };
}

function clampMin(value: number, min: number): number {
  return value < min ? min : value;
}
