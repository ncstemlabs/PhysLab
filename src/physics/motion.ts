/**
 * Motion — one-dimensional kinematics with constant acceleration.
 *
 * CONVENTIONS
 * -----------
 * Position x is measured in metres (m) from a chosen origin. Positive points
 * to the right along the track and negative points to the left. Time t is in
 * seconds (s), velocity in metres per second (m/s) and acceleration in metres
 * per second squared (m/s²). Initial position is limited to −50…+50 m,
 * initial velocity to −20…+20 m/s, acceleration to −10…+10 m/s² and the run
 * duration to 1…60 s. Positions during a run may leave the starting range.
 *
 * CONSTANT-ACCELERATION EQUATIONS
 * -------------------------------
 *   x(t) = x₀ + v₀·t + ½·a·t²
 *   v(t) = v₀ + a·t
 *   a(t) = a
 *   Δx   = x(t) − x₀ = v₀·t + ½·a·t²
 *   v²   = v₀² + 2·a·Δx
 *   v_avg = Δx / Δt                 (average velocity, a vector along x)
 *   average speed = total distance / Δt   (a scalar)
 *
 * DISTANCE AND DISPLACEMENT
 * -------------------------
 * Displacement is the net change in position and can be positive, negative
 * or zero. Total distance is the length of the path actually travelled and
 * never decreases. With constant acceleration the velocity can cross zero at
 * most once, at t = −v₀/a when v₀ and a have opposite signs. The path is then
 * split at that turning point:
 *   distance = |x(turn) − x₀| + |x(t) − x(turn)|
 * Before the turning point (or when there is no turning point) the motion
 * does not reverse, so distance = |x(t) − x₀|.
 *
 * SIGN OF ACCELERATION
 * --------------------
 * Acceleration alone does not tell you whether an object speeds up or slows
 * down. When velocity and acceleration point in the same direction (v·a > 0),
 * speed increases. When they point in opposite directions (v·a < 0), speed
 * decreases. Negative acceleration can therefore speed up an object that is
 * moving in the negative direction.
 *
 * COMPARISON MODE
 * ---------------
 * Two objects meet when x_A(t) = x_B(t). Subtracting their position functions
 * gives a quadratic in time:
 *   ½·(a_A − a_B)·t² + (v_A − v_B)·t + (x_A − x_B) = 0
 * The solver below handles the linear case (equal accelerations), repeated
 * roots (just touching) and two distinct roots. Only meetings during the run
 * [0, duration] are returned. The destination solver uses the same quadratic
 * position equation and returns the earliest non-negative time at which an
 * object is at the target position.
 */

export const MOTION_POSITION_MIN = -50;
export const MOTION_POSITION_MAX = 50;
export const MOTION_VELOCITY_MIN = -20;
export const MOTION_VELOCITY_MAX = 20;
export const MOTION_ACCELERATION_MIN = -10;
export const MOTION_ACCELERATION_MAX = 10;
export const MOTION_DURATION_MIN = 1;
export const MOTION_DURATION_MAX = 60;
export const MOTION_DESTINATION_MIN = -50;
export const MOTION_DESTINATION_MAX = 100;

/** Small numbers are treated as zero, in their SI unit. */
const EPSILON = 1e-9;
/** Time tolerance for roots that lie on the boundaries of a run, in seconds. */
const TIME_EPSILON = 1e-9;
/** Coefficient tolerance for equal accelerations in the meeting solver. */
const COEFFICIENT_EPSILON = 1e-12;

export interface MotionParams {
  /** Initial position x₀ in metres. */
  initialPosition: number;
  /** Initial velocity v₀ in m/s; positive points right. */
  initialVelocity: number;
  /** Constant acceleration a in m/s²; positive points right. */
  acceleration: number;
}

export type MotionPhase =
  | 'at-rest'
  | 'constant-velocity'
  | 'speeding-up'
  | 'slowing-down'
  | 'turning-point';

export interface MotionSample {
  /** Elapsed time in seconds. */
  t: number;
  /** Position in metres. */
  x: number;
  /** Velocity in m/s. */
  v: number;
  /** Acceleration in m/s². */
  a: number;
}

export interface MotionState extends MotionSample {
  /** Initial position x₀ in metres. */
  initialPosition: number;
  /** Net displacement x(t) − x₀ in metres. */
  displacement: number;
  /** Total path length travelled up to time t, in metres. */
  distance: number;
  /** Average velocity Δx/Δt in m/s; null at t = 0 where Δt = 0. */
  averageVelocity: number | null;
  /** Average speed (total distance)/Δt in m/s; null at t = 0. */
  averageSpeed: number | null;
  /** Current motion phase, from the signs of velocity and acceleration. */
  phase: MotionPhase;
}

export interface DirectionChange {
  /** Time at which the velocity is zero and then changes sign, in seconds. */
  time: number;
  /** Position at that instant, in metres. */
  position: number;
}

export type MeetingKind = 'never' | 'always' | 'once' | 'twice';

export interface MeetingAnalysis {
  kind: MeetingKind;
  /** Meeting times inside the run, in seconds, in increasing order. */
  times: number[];
  /** Shared position at each meeting, in metres. */
  positions: number[];
}

export interface PositionRange {
  min: number;
  max: number;
}

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function clean(value: number): number {
  return Math.abs(value) < 1e-12 ? 0 : value;
}

/** Clamp a time to a finite, non-negative value. */
function safeTime(time: number): number {
  return Number.isFinite(time) && time > 0 ? time : 0;
}

/** Clamp a duration to the supported 1…60 s range. */
export function clampMotionDuration(duration: number): number {
  return clamp(finiteOr(duration, 10), MOTION_DURATION_MIN, MOTION_DURATION_MAX);
}

export function clampMotionPosition(position: number): number {
  return clamp(finiteOr(position, 0), MOTION_POSITION_MIN, MOTION_POSITION_MAX);
}

export function clampMotionVelocity(velocity: number): number {
  return clamp(finiteOr(velocity, 0), MOTION_VELOCITY_MIN, MOTION_VELOCITY_MAX);
}

export function clampMotionAcceleration(acceleration: number): number {
  return clamp(
    finiteOr(acceleration, 0),
    MOTION_ACCELERATION_MIN,
    MOTION_ACCELERATION_MAX,
  );
}

export function clampMotionDestination(destination: number): number {
  return clamp(
    finiteOr(destination, 0),
    MOTION_DESTINATION_MIN,
    MOTION_DESTINATION_MAX,
  );
}

/** Clamp every starting condition to its supported range and remove NaN. */
export function normalizeMotionParams(params: MotionParams): MotionParams {
  return {
    initialPosition: clampMotionPosition(params.initialPosition),
    initialVelocity: clampMotionVelocity(params.initialVelocity),
    acceleration: clampMotionAcceleration(params.acceleration),
  };
}

/** Position x(t) = x₀ + v₀·t + ½·a·t², in metres. */
export function positionAt(params: MotionParams, time: number): number {
  const p = normalizeMotionParams(params);
  const t = safeTime(time);
  return clean(p.initialPosition + p.initialVelocity * t + 0.5 * p.acceleration * t * t);
}

/** Velocity v(t) = v₀ + a·t, in m/s. */
export function velocityAt(params: MotionParams, time: number): number {
  const p = normalizeMotionParams(params);
  const t = safeTime(time);
  return clean(p.initialVelocity + p.acceleration * t);
}

/** Acceleration a(t) = a, in m/s². */
export function accelerationAt(params: MotionParams): number {
  return clean(normalizeMotionParams(params).acceleration);
}

/** Displacement Δx(t) = x(t) − x₀ = v₀·t + ½·a·t², in metres. */
export function displacementAt(params: MotionParams, time: number): number {
  const p = normalizeMotionParams(params);
  const t = safeTime(time);
  return clean(p.initialVelocity * t + 0.5 * p.acceleration * t * t);
}

/**
 * Time at which the velocity reaches zero and changes sign, or null when the
 * motion has no reversal. A reversal needs v₀ and a to have opposite signs.
 */
export function reversalTime(params: MotionParams): number | null {
  const p = normalizeMotionParams(params);
  if (Math.abs(p.acceleration) <= EPSILON) return null;
  const t = -p.initialVelocity / p.acceleration;
  if (!Number.isFinite(t) || t <= EPSILON) return null;
  return t;
}

/**
 * The direction change inside a run of the given duration, or null. A turn
 * that lands exactly on the final instant is not a reversal: the velocity is
 * still on its original side for the whole run and only reaches zero at the end.
 */
export function directionChange(params: MotionParams, duration: number): DirectionChange | null {
  const p = normalizeMotionParams(params);
  const limit = clampMotionDuration(duration);
  const turn = reversalTime(p);
  if (turn === null || turn >= limit - TIME_EPSILON) return null;
  return { time: turn, position: positionAt(p, turn) };
}

/**
 * Total distance travelled up to time t, in metres. Distance is a scalar and
 * never decreases, even after the object reverses direction.
 */
export function distanceAt(params: MotionParams, time: number): number {
  const p = normalizeMotionParams(params);
  const t = safeTime(time);
  if (t <= 0) return 0;

  const pathAt = (s: number) =>
    p.initialVelocity * s + 0.5 * p.acceleration * s * s;

  const turn = reversalTime(p);
  if (turn === null || turn > t + TIME_EPSILON) {
    return clean(Math.abs(pathAt(t)));
  }

  const turnTime = Math.min(turn, t);
  const toTurn = pathAt(turnTime);
  const afterTurn = pathAt(t) - toTurn;
  return clean(Math.abs(toTurn) + Math.abs(afterTurn));
}

/**
 * Average velocity Δx/Δt in m/s. At t = 0 the elapsed time is zero, so the
 * average velocity is undefined and null is returned.
 */
export function averageVelocityAt(params: MotionParams, time: number): number | null {
  const t = safeTime(time);
  if (t <= 0) return null;
  return displacementAt(params, t) / t;
}

/**
 * Average speed = total distance / Δt, in m/s. At t = 0 the elapsed time is
 * zero, so the average speed is undefined and null is returned.
 */
export function averageSpeedAt(params: MotionParams, time: number): number | null {
  const t = safeTime(time);
  if (t <= 0) return null;
  return distanceAt(params, t) / t;
}

/** Classify the motion from the signs of velocity and acceleration. */
export function motionPhaseAt(params: MotionParams, time: number): MotionPhase {
  const p = normalizeMotionParams(params);
  const t = safeTime(time);
  const v = velocityAt(p, t);
  const a = p.acceleration;

  if (Math.abs(v) <= EPSILON) {
    if (Math.abs(a) <= EPSILON) return 'at-rest';
    const turn = reversalTime(p);
    if (turn !== null && Math.abs(t - turn) <= 1e-7) return 'turning-point';
    if (t <= 1e-7) return 'at-rest';
    // Started from rest with a nonzero acceleration: it is now speeding up.
    return turn === null ? 'speeding-up' : 'turning-point';
  }

  if (Math.abs(a) <= EPSILON) return 'constant-velocity';
  return v * a > 0 ? 'speeding-up' : 'slowing-down';
}

/** Full kinematic snapshot at time t, including distance and averages. */
export function motionStateAt(params: MotionParams, time: number): MotionState {
  const p = normalizeMotionParams(params);
  const t = safeTime(time);
  const position = positionAt(p, t);
  return {
    t,
    x: position,
    v: velocityAt(p, t),
    a: clean(p.acceleration),
    initialPosition: p.initialPosition,
    displacement: clean(position - p.initialPosition),
    distance: distanceAt(p, t),
    averageVelocity: averageVelocityAt(p, t),
    averageSpeed: averageSpeedAt(p, t),
    phase: motionPhaseAt(p, t),
  };
}

/** Small graphics sample at time t. */
export function sampleMotionAt(params: MotionParams, time: number): MotionSample {
  const p = normalizeMotionParams(params);
  const t = safeTime(time);
  return {
    t,
    x: positionAt(p, t),
    v: velocityAt(p, t),
    a: clean(p.acceleration),
  };
}

/**
 * Minimum and maximum position over [0, duration]. A quadratic on an interval
 * reaches its extremes at an endpoint or at the turning point inside it.
 */
export function positionRange(params: MotionParams, duration: number): PositionRange {
  const p = normalizeMotionParams(params);
  const limit = clampMotionDuration(duration);
  const start = positionAt(p, 0);
  const end = positionAt(p, limit);
  let min = Math.min(start, end);
  let max = Math.max(start, end);
  const turn = reversalTime(p);
  if (turn !== null && turn <= limit + TIME_EPSILON) {
    const atTurn = positionAt(p, Math.min(turn, limit));
    min = Math.min(min, atTurn);
    max = Math.max(max, atTurn);
  }
  return { min, max };
}

/**
 * Solve for the times at which two objects share the same position within a
 * run. Handles never meeting, always overlapping, one meeting and two
 * meetings. Positions use object A's equation; at every returned time both
 * position functions agree.
 */
export function analyzeMeeting(
  a: MotionParams,
  b: MotionParams,
  duration: number,
): MeetingAnalysis {
  const first = normalizeMotionParams(a);
  const second = normalizeMotionParams(b);
  const limit = clampMotionDuration(duration);

  const dx = first.initialPosition - second.initialPosition;
  const dv = first.initialVelocity - second.initialVelocity;
  const da = first.acceleration - second.acceleration;

  const collect = (rawTimes: number[]): MeetingAnalysis => {
    const sorted = [...rawTimes].sort((left, right) => left - right);
    const accepted: number[] = [];
    for (const raw of sorted) {
      if (!Number.isFinite(raw)) continue;
      if (raw < -TIME_EPSILON || raw > limit + TIME_EPSILON) continue;
      const t = clean(clamp(raw, 0, limit));
      if (accepted.some((existing) => Math.abs(existing - t) <= 1e-7)) continue;
      accepted.push(t);
    }
    if (accepted.length === 0) return { kind: 'never', times: [], positions: [] };
    return {
      kind: accepted.length === 1 ? 'once' : 'twice',
      times: accepted,
      positions: accepted.map((t) => positionAt(first, t)),
    };
  };

  if (Math.abs(da) <= COEFFICIENT_EPSILON) {
    if (Math.abs(dv) <= EPSILON) {
      return Math.abs(dx) <= EPSILON
        ? { kind: 'always', times: [], positions: [] }
        : { kind: 'never', times: [], positions: [] };
    }
    return collect([-dx / dv]);
  }

  // ½·da·t² + dv·t + dx = 0  →  da·t² + 2·dv·t + 2·dx = 0.
  const discriminant = dv * dv - 2 * da * dx;
  if (discriminant < -1e-9) {
    return { kind: 'never', times: [], positions: [] };
  }
  const root = Math.sqrt(Math.max(0, discriminant));
  return collect([(-dv - root) / da, (-dv + root) / da]);
}

/**
 * Earliest time t ≥ 0 at which an object is at the target position, or null
 * when the object never reaches it. Used for the destination race in
 * comparison mode.
 */
export function timeToReachPosition(params: MotionParams, target: number): number | null {
  const p = normalizeMotionParams(params);
  if (!Number.isFinite(target)) return null;

  const delta = target - p.initialPosition;

  if (Math.abs(p.acceleration) <= EPSILON) {
    if (Math.abs(p.initialVelocity) <= EPSILON) {
      return Math.abs(delta) <= EPSILON ? 0 : null;
    }
    const t = delta / p.initialVelocity;
    if (t < -TIME_EPSILON) return null;
    return clean(Math.max(0, t));
  }

  // ½·a·t² + v₀·t − delta = 0  →  a·t² + 2·v₀·t − 2·delta = 0.
  const discriminant = p.initialVelocity * p.initialVelocity + 2 * p.acceleration * delta;
  if (discriminant < -1e-9) return null;
  const root = Math.sqrt(Math.max(0, discriminant));
  const candidates = [
    (-p.initialVelocity - root) / p.acceleration,
    (-p.initialVelocity + root) / p.acceleration,
  ].filter((t) => Number.isFinite(t) && t >= -TIME_EPSILON);

  if (candidates.length === 0) return null;
  return clean(Math.max(0, Math.min(...candidates)));
}

/** True when velocity and acceleration point in the same direction. */
export function isSpeedingUp(params: MotionParams, time: number): boolean {
  const p = normalizeMotionParams(params);
  return velocityAt(p, time) * p.acceleration > 0;
}

/** True when velocity and acceleration point in opposite directions. */
export function isSlowingDown(params: MotionParams, time: number): boolean {
  const p = normalizeMotionParams(params);
  return velocityAt(p, time) * p.acceleration < 0;
}
