/**
 * Circular motion physics.
 *
 * Angles are kept in radians internally. Counterclockwise rotation is positive
 * and clockwise rotation is negative. All functions accept plain numbers and
 * clamp their inputs so invalid values can never reach the simulation.
 */

export const CIRCULAR_MASS_MIN = 0.1;
export const CIRCULAR_MASS_MAX = 20;
export const CIRCULAR_RADIUS_MIN = 0.2;
export const CIRCULAR_RADIUS_MAX = 20;
export const CIRCULAR_SPEED_MIN = 0.1;
export const CIRCULAR_SPEED_MAX = 30;
export const CIRCULAR_TANGENTIAL_ACCEL_MIN = -5;
export const CIRCULAR_TANGENTIAL_ACCEL_MAX = 5;
export const CIRCULAR_DURATION_MIN = 2;
export const CIRCULAR_DURATION_MAX = 60;

const EPSILON = 1e-12;
const ZERO_EPSILON = 1e-9;
const TAU = Math.PI * 2;

export type RotationDirection = 'ccw' | 'cw';
/** +1 for counterclockwise, −1 for clockwise. */
export type DirectionSign = 1 | -1;
export type CircularPhase = 'uniform' | 'speeding-up' | 'slowing-down' | 'at-rest';

export interface CircularObjectParams {
  /** Mass in kilograms. */
  mass: number;
  /** Radius in metres. Always positive. */
  radius: number;
  /** Tangential speed at t = 0, in m/s (magnitude). */
  speed: number;
  /** Direction around the circle. */
  direction: RotationDirection;
}

export interface CircularState {
  t: number;
  mass: number;
  radius: number;
  direction: RotationDirection;
  directionSign: DirectionSign;
  /** Tangential speed magnitude, in m/s. */
  speed: number;
  /** Signed angular velocity, in rad/s (+ counterclockwise, − clockwise). */
  angularVelocity: number;
  /** Angular velocity magnitude, in rad/s. */
  angularSpeed: number;
  /** Signed cumulative angle from the start ray, in radians. */
  angularDisplacement: number;
  /** Signed angular displacement, in degrees. */
  angularDisplacementDegrees: number;
  /** Continuous revolutions travelled (always non-negative). */
  revolutions: number;
  /** Whole revolutions completed. */
  completedRevolutions: number;
  /** Instantaneous period, in seconds, or null when the object is at rest. */
  period: number | null;
  /** Instantaneous frequency, in hertz, or null when the object is at rest. */
  frequency: number | null;
  /** Centripetal acceleration magnitude, in m/s². */
  centripetalAcceleration: number;
  /** Centripetal force magnitude, in newtons. */
  centripetalForce: number;
  /**
   * Effective tangential acceleration, in m/s². Positive means speeding up,
   * negative means slowing down; zero when uniform or stopped.
   */
  tangentialAcceleration: number;
  /** Resultant acceleration magnitude, in m/s². */
  totalAcceleration: number;
  /** Path length travelled along the circle, in metres. */
  arcLength: number;
  phase: CircularPhase;
  stopped: boolean;
}

export interface Vec2 {
  x: number;
  y: number;
}

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function clean(value: number): number {
  return Math.abs(value) < EPSILON ? 0 : value;
}

function safeTime(time: number): number {
  return Number.isFinite(time) && time > 0 ? time : 0;
}

export function clampCircularMass(mass: number): number {
  return clamp(finiteOr(mass, CIRCULAR_MASS_MIN), CIRCULAR_MASS_MIN, CIRCULAR_MASS_MAX);
}

export function clampCircularRadius(radius: number): number {
  return clamp(finiteOr(radius, CIRCULAR_RADIUS_MIN), CIRCULAR_RADIUS_MIN, CIRCULAR_RADIUS_MAX);
}

export function clampCircularSpeed(speed: number): number {
  return clamp(finiteOr(speed, CIRCULAR_SPEED_MIN), CIRCULAR_SPEED_MIN, CIRCULAR_SPEED_MAX);
}

export function clampCircularTangentialAcceleration(acceleration: number): number {
  return clamp(
    finiteOr(acceleration, 0),
    CIRCULAR_TANGENTIAL_ACCEL_MIN,
    CIRCULAR_TANGENTIAL_ACCEL_MAX,
  );
}

export function clampCircularDuration(duration: number): number {
  return clamp(finiteOr(duration, 10), CIRCULAR_DURATION_MIN, CIRCULAR_DURATION_MAX);
}

export function clampCircularDirection(direction: RotationDirection): RotationDirection {
  return direction === 'cw' ? 'cw' : 'ccw';
}

/** +1 for counterclockwise, −1 for clockwise. */
export function directionSign(direction: RotationDirection): DirectionSign {
  return clampCircularDirection(direction) === 'cw' ? -1 : 1;
}

/** Clamp every field of an object setup so it is safe to simulate. */
export function normalizeCircularObjectParams(
  params: CircularObjectParams,
): CircularObjectParams {
  return {
    mass: clampCircularMass(params.mass),
    radius: clampCircularRadius(params.radius),
    speed: clampCircularSpeed(params.speed),
    direction: clampCircularDirection(params.direction),
  };
}

/** ω = v / r (magnitude), in rad/s. The radius is always positive. */
export function angularVelocityMagnitude(speed: number, radius: number): number {
  const r = clampCircularRadius(radius);
  return Math.abs(finiteOr(speed, 0)) / r;
}

/** v = rω (magnitude), in m/s. */
export function tangentialSpeed(radius: number, angularSpeedMagnitude: number): number {
  const r = clampCircularRadius(radius);
  const omega = Math.abs(finiteOr(angularSpeedMagnitude, 0));
  return clean(r * omega);
}

/** T = 2πr / v = 2π / |ω|, in seconds. Returns null at zero speed. */
export function periodOf(radius: number, speed: number): number | null {
  const r = clampCircularRadius(radius);
  const v = Math.abs(finiteOr(speed, 0));
  if (v <= EPSILON) return null;
  return (TAU * r) / v;
}

/** f = 1 / T = v / (2πr), in hertz. Returns null at zero speed. */
export function frequencyOf(radius: number, speed: number): number | null {
  const period = periodOf(radius, speed);
  return period === null ? null : 1 / period;
}

/** a_c = v² / r = rω², in m/s². */
export function centripetalAcceleration(speed: number, radius: number): number {
  const r = clampCircularRadius(radius);
  const v = Math.abs(finiteOr(speed, 0));
  return clean((v * v) / r);
}

/** F_c = m a_c = m v² / r = m r ω², in newtons. */
export function centripetalForce(mass: number, speed: number, radius: number): number {
  return clean(clampCircularMass(mass) * centripetalAcceleration(speed, radius));
}

/**
 * Tangential speed magnitude at time t with constant tangential acceleration.
 * Positive acceleration increases speed. Negative acceleration decreases it
 * until the object stops at zero; it does not run backwards.
 */
export function speedAt(
  params: CircularObjectParams,
  tangentialAcceleration: number,
  time: number,
): number {
  const p = normalizeCircularObjectParams(params);
  const a = clampCircularTangentialAcceleration(tangentialAcceleration);
  const t = safeTime(time);
  if (a < 0) {
    const stopTime = p.speed / -a;
    if (t >= stopTime - 1e-12) return 0;
  }
  return clean(p.speed + a * t);
}

/** Path length along the circle at time t, in metres. */
export function arcLengthAt(
  params: CircularObjectParams,
  tangentialAcceleration: number,
  time: number,
): number {
  const p = normalizeCircularObjectParams(params);
  const a = clampCircularTangentialAcceleration(tangentialAcceleration);
  const t = safeTime(time);
  const effectiveTime = a < 0 ? Math.min(t, p.speed / -a) : t;
  return clean(p.speed * effectiveTime + 0.5 * a * effectiveTime * effectiveTime);
}

/**
 * Signed cumulative angular displacement θ(t) = ±s(t)/r, in radians.
 * Counterclockwise is positive, clockwise is negative.
 */
export function angularDisplacementAt(
  params: CircularObjectParams,
  tangentialAcceleration: number,
  time: number,
): number {
  const p = normalizeCircularObjectParams(params);
  const arc = arcLengthAt(p, tangentialAcceleration, time);
  return clean(directionSign(p.direction) * (arc / p.radius));
}

/** Signed angular velocity ω(t) = ±v(t)/r, in rad/s. */
export function angularVelocityAt(
  params: CircularObjectParams,
  tangentialAcceleration: number,
  time: number,
): number {
  const p = normalizeCircularObjectParams(params);
  return clean((directionSign(p.direction) * speedAt(p, tangentialAcceleration, time)) / p.radius);
}

/**
 * Effective tangential acceleration at time t, in m/s². It is zero once a
 * slowing object has stopped, because its speed no longer changes.
 */
export function effectiveTangentialAccelerationAt(
  params: CircularObjectParams,
  tangentialAcceleration: number,
  time: number,
): number {
  const speed = speedAt(params, tangentialAcceleration, time);
  if (speed <= ZERO_EPSILON) return 0;
  return clean(clampCircularTangentialAcceleration(tangentialAcceleration));
}

/** Full kinematic snapshot at time t. */
export function circularStateAt(
  params: CircularObjectParams,
  tangentialAcceleration: number,
  time: number,
): CircularState {
  const p = normalizeCircularObjectParams(params);
  const a = clampCircularTangentialAcceleration(tangentialAcceleration);
  const t = safeTime(time);
  const speed = speedAt(p, a, t);
  const radius = p.radius;
  const sign = directionSign(p.direction);
  const theta = angularDisplacementAt(p, a, t);
  const arcLength = arcLengthAt(p, a, t);
  const angularSpeedValue = speed / radius;
  const period = periodOf(radius, speed);
  const frequency = period === null ? null : 1 / period;
  const aC = centripetalAcceleration(speed, radius);
  const force = clean(p.mass * aC);
  const aTClean = effectiveTangentialAccelerationAt(p, a, t);
  const total = clean(Math.hypot(aC, aTClean));
  const revolutions = Math.abs(theta) / TAU;
  const stopped = speed <= ZERO_EPSILON;
  const phase: CircularPhase = stopped
    ? 'at-rest'
    : Math.abs(aTClean) <= EPSILON
      ? 'uniform'
      : aTClean > 0
        ? 'speeding-up'
        : 'slowing-down';

  return {
    t,
    mass: p.mass,
    radius,
    direction: p.direction,
    directionSign: sign,
    speed,
    angularVelocity: clean(sign * angularSpeedValue),
    angularSpeed: angularSpeedValue,
    angularDisplacement: theta,
    angularDisplacementDegrees: clean((theta * 180) / Math.PI),
    revolutions,
    completedRevolutions: Math.floor(revolutions + 1e-9),
    period,
    frequency,
    centripetalAcceleration: aC,
    centripetalForce: force,
    tangentialAcceleration: aTClean,
    totalAcceleration: total,
    arcLength,
    phase,
    stopped,
  };
}

/* ---------- Vector helpers (standard maths axes: +x right, +y up) ---------- */

export function radialUnit(angleRad: number): Vec2 {
  return { x: Math.cos(angleRad), y: Math.sin(angleRad) };
}

/** Unit tangent in the direction of motion: counterclockwise or clockwise. */
export function tangentUnit(
  angleRad: number,
  direction: RotationDirection | DirectionSign,
): Vec2 {
  const sign = typeof direction === 'number' ? direction : directionSign(direction);
  return { x: -Math.sin(angleRad) * sign, y: Math.cos(angleRad) * sign };
}

/** Position relative to the circle centre. Starting angle is 0 rad (+x). */
export function positionVector(radius: number, angleRad: number): Vec2 {
  const r = Math.max(0, finiteOr(radius, 0));
  return { x: r * Math.cos(angleRad), y: r * Math.sin(angleRad) };
}

/** Velocity vector: tangent to the circle with magnitude v. */
export function velocityVector(state: CircularState): Vec2 {
  const tangent = tangentUnit(state.angularDisplacement, state.directionSign);
  return { x: tangent.x * state.speed, y: tangent.y * state.speed };
}

/** Centripetal acceleration vector: points from the object to the centre. */
export function centripetalAccelerationVector(state: CircularState): Vec2 {
  const radial = radialUnit(state.angularDisplacement);
  return {
    x: -radial.x * state.centripetalAcceleration,
    y: -radial.y * state.centripetalAcceleration,
  };
}

/** Net centripetal force vector: mass times centripetal acceleration. */
export function centripetalForceVector(state: CircularState): Vec2 {
  const aC = centripetalAccelerationVector(state);
  return { x: aC.x * state.mass, y: aC.y * state.mass };
}

/**
 * Tangential acceleration vector: along the direction of motion when speeding
 * up (positive a_t), opposite the direction of motion when slowing down.
 */
export function tangentialAccelerationVector(state: CircularState): Vec2 {
  const tangent = tangentUnit(state.angularDisplacement, state.directionSign);
  return {
    x: tangent.x * state.tangentialAcceleration,
    y: tangent.y * state.tangentialAcceleration,
  };
}

/** Resultant acceleration vector: centripetal plus tangential components. */
export function totalAccelerationVector(state: CircularState): Vec2 {
  const aC = centripetalAccelerationVector(state);
  const aT = tangentialAccelerationVector(state);
  return { x: aC.x + aT.x, y: aC.y + aT.y };
}

export function vectorMagnitude(vector: Vec2): number {
  return Math.hypot(vector.x, vector.y);
}
