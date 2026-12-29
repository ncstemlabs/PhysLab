/**
 * Projectile motion — ideal (no air resistance) and quadratic drag.
 *
 * COORDINATE CONVENTION
 * ---------------------
 * x is the horizontal distance from the launch point, positive to the right (m).
 * y is the height above the ground, positive upward (m); the launch point is at
 * y = h0 and ground level is y = 0. Gravity pulls downward, so the acceleration
 * is (0, -g) with g >= 0. The launch angle θ is measured above the horizontal
 * in degrees and is converted to radians for every trigonometric calculation.
 *
 * IDEAL MODEL (air resistance off or drag = 0)
 * --------------------------------------------
 *   vx0 = v0·cos θ                 vy0 = v0·sin θ
 *   ax  = 0                        ay  = -g
 *   x(t) = vx0·t                   y(t) = h0 + vy0·t - ½·g·t²
 *   vx(t) = vx0                    vy(t) = vy0 - g·t
 *   flight time: t_f = (vy0 + √(vy0² + 2·g·h0)) / g
 *   apex:        t_a = vy0 / g  (when vy0 > 0),  h_max = h0 + vy0² / (2·g)
 *   range:       R = vx0·t_f
 *
 * NUMERICAL DRAG MODEL (air resistance on, drag coefficient k > 0)
 * ----------------------------------------------------------------
 * Drag acts opposite to the velocity vector with magnitude k·|v|²:
 *   a_drag = -k·|v|·v,      a = (0, -g) + a_drag
 * The state (x, y, vx, vy) is integrated with classic fourth-order
 * Runge–Kutta steps of DRAG_TIME_STEP seconds. The touchdown instant is
 * refined by bisection inside the final step, so the projectile always stops
 * at y = 0. The ideal analytical model and the numerical drag model are kept
 * completely separate.
 */

export const PROJECTILE_SPEED_MIN = 1;
export const PROJECTILE_SPEED_MAX = 50;
export const PROJECTILE_ANGLE_MIN = 0;
export const PROJECTILE_ANGLE_MAX = 90;
export const PROJECTILE_HEIGHT_MIN = 0;
export const PROJECTILE_HEIGHT_MAX = 40;
export const PROJECTILE_GRAVITY_MIN = 0.5;
export const PROJECTILE_GRAVITY_MAX = 30;
export const PROJECTILE_DRAG_MIN = 0;
export const PROJECTILE_DRAG_MAX = 0.2;
export const PROJECTILE_DRAG_DEFAULT = 0.05;

/** Integration step for the drag model, in seconds. */
export const DRAG_TIME_STEP = 0.005;
/** Safety limit for the drag integration, in seconds of simulated time. */
const MAX_FLIGHT_TIME = 300;
/** Upper bound on the number of points kept for drawing a trajectory. */
const MAX_DRAW_POINTS = 600;

export interface ProjectileConditions {
  /** Launch speed v0 in m/s. */
  speed: number;
  /** Launch angle θ above the horizontal, in degrees (0–90). */
  angle: number;
  /** Gravitational acceleration magnitude g in m/s², pointing downward. */
  gravity: number;
  /** Launch height h0 above the ground, in metres. */
  height: number;
  /** Air resistance switch. When off (or drag = 0) the ideal model is used. */
  airResistance: boolean;
  /** Quadratic drag coefficient k in 1/m: a_drag = -k·|v|·v. */
  drag: number;
}

export interface ProjectileState {
  /** Elapsed time since launch, in seconds. */
  time: number;
  /** Horizontal distance from the launch point, in metres. */
  x: number;
  /** Height above the ground, in metres. */
  y: number;
  /** Horizontal velocity, in m/s (positive to the right). */
  vx: number;
  /** Vertical velocity, in m/s (positive upward). */
  vy: number;
  /** Horizontal acceleration, in m/s². */
  ax: number;
  /** Vertical acceleration, in m/s² (negative downward). */
  ay: number;
  /** Magnitude of the velocity, |v|, in m/s. */
  speed: number;
  /** True once the projectile has reached the ground. */
  landed: boolean;
}

export interface TrajectorySummary {
  /** Total time of flight until y = 0, in seconds. */
  flightTime: number;
  /** Horizontal distance at touchdown, in metres. */
  range: number;
  /** Greatest height above the ground, in metres. */
  maxHeight: number;
  /** Time at which the greatest height is reached, in seconds. */
  apexTime: number;
  /** Horizontal position of the highest point, in metres. */
  apexX: number;
  /** Speed at touchdown, in m/s. */
  finalSpeed: number;
  /** Horizontal velocity at touchdown, in m/s. */
  finalVx: number;
  /** Vertical velocity at touchdown, in m/s (negative when descending). */
  finalVy: number;
  /** Angle of the touchdown velocity below the horizontal, in degrees. */
  finalAngle: number;
}

export type TrajectoryModel = 'ideal' | 'drag';

export interface Trajectory {
  conditions: ProjectileConditions;
  model: TrajectoryModel;
  summary: TrajectorySummary;
  /** Sample states from launch to touchdown, ordered by time. */
  points: readonly ProjectileState[];
  /** State at elapsed time t (clamped to the flight). */
  at(time: number): ProjectileState;
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function clampMin(value: number, min: number): number {
  return value < min ? min : value;
}

/** True when the conditions call for the numerical drag model. */
export function usesDrag(conditions: ProjectileConditions): boolean {
  return conditions.airResistance && conditions.drag > 0;
}

/** Initial velocity components: vx0 = v0·cos θ, vy0 = v0·sin θ. */
export function initialVelocities(conditions: ProjectileConditions): { vx: number; vy: number } {
  const theta = toRadians(conditions.angle);
  const speed = clampMin(conditions.speed, 0);
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  return {
    vx: Math.abs(cos) < 1e-12 ? 0 : speed * cos,
    vy: Math.abs(sin) < 1e-12 ? 0 : speed * sin,
  };
}

/**
 * Ideal time of flight until the projectile reaches ground level (y = 0).
 * Solves ½·g·t² - vy0·t - h0 = 0, so a launch from a height is handled.
 * Returns Infinity when the projectile can never reach the ground.
 */
export function landingTime(conditions: ProjectileConditions): number {
  const g = clampMin(conditions.gravity, 0);
  const h0 = clampMin(conditions.height, 0);
  const { vy } = initialVelocities(conditions);

  if (g === 0) {
    if (vy > 0) return Number.POSITIVE_INFINITY;
    if (vy === 0) return h0 === 0 ? 0 : Number.POSITIVE_INFINITY;
    return h0 / -vy;
  }

  return Math.max((vy + Math.sqrt(vy * vy + 2 * g * h0)) / g, 0);
}

/** Ideal time at which the vertical velocity reaches zero (0 if never rising). */
export function apexTime(conditions: ProjectileConditions): number {
  const g = clampMin(conditions.gravity, 0);
  const { vy } = initialVelocities(conditions);
  if (vy <= 0 || g <= 0) return 0;
  return vy / g;
}

/** Ideal trajectory state at elapsed time t, using the closed-form equations. */
export function idealStateAt(time: number, conditions: ProjectileConditions): ProjectileState {
  const g = clampMin(conditions.gravity, 0);
  const h0 = clampMin(conditions.height, 0);
  const { vx: vx0, vy: vy0 } = initialVelocities(conditions);
  const flight = landingTime(conditions);
  const t = clampMin(time, 0);
  const at = Number.isFinite(flight) ? Math.min(t, flight) : t;
  const landed = at >= flight;
  const rawY = h0 + vy0 * at - 0.5 * g * at * at;
  const vy = vy0 - g * at;

  return {
    time: at,
    x: vx0 * at,
    y: landed ? 0 : Math.max(rawY, 0),
    vx: vx0,
    vy,
    ax: 0,
    ay: -g,
    speed: Math.hypot(vx0, vy),
    landed,
  };
}

function buildSummary(
  flightTime: number,
  range: number,
  maxHeight: number,
  apexT: number,
  apexX: number,
  finalVx: number,
  finalVy: number,
): TrajectorySummary {
  const finalSpeed = Math.hypot(finalVx, finalVy);
  const rawAngle =
    finalSpeed > 1e-9 ? (Math.atan2(-finalVy, Math.abs(finalVx)) * 180) / Math.PI : 0;
  return {
    flightTime,
    range,
    maxHeight,
    apexTime: apexT,
    apexX,
    finalSpeed,
    finalVx,
    finalVy,
    finalAngle: Math.max(rawAngle, 0),
  };
}

/** Closed-form flight summary for the ideal model. */
export function idealSummary(conditions: ProjectileConditions): TrajectorySummary {
  const g = clampMin(conditions.gravity, 0);
  const h0 = clampMin(conditions.height, 0);
  const { vx: vx0, vy: vy0 } = initialVelocities(conditions);
  const flight = landingTime(conditions);
  const apexRaw = apexTime(conditions);
  const apexT = Number.isFinite(flight) ? Math.min(apexRaw, flight) : apexRaw;
  const apexHeight = h0 + vy0 * apexT - 0.5 * g * apexT * apexT;
  const finalVy = Number.isFinite(flight) ? vy0 - g * flight : 0;

  return buildSummary(
    flight,
    vx0 * flight,
    Math.max(apexHeight, h0),
    apexT,
    vx0 * apexT,
    vx0,
    finalVy,
  );
}

export interface DragAcceleration {
  ax: number;
  ay: number;
  /** |a|, the magnitude of the total acceleration, in m/s². */
  magnitude: number;
  /** |v|, the current speed, in m/s. */
  speed: number;
}

/**
 * Instantaneous acceleration with quadratic drag:
 * a = (0, -g) - k·|v|·v. Drag always points opposite to the velocity.
 */
export function accelerationAt(
  vx: number,
  vy: number,
  gravity: number,
  drag: number,
): DragAcceleration {
  const g = clampMin(gravity, 0);
  const k = clampMin(drag, 0);
  const speed = Math.hypot(vx, vy);
  const ax = 0 - k * speed * vx;
  const ay = -g - k * speed * vy;
  return { ax, ay, magnitude: Math.hypot(ax, ay), speed };
}

interface KinematicState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function derivative(state: KinematicState, g: number, k: number): KinematicState {
  const speed = Math.hypot(state.vx, state.vy);
  return {
    x: state.vx,
    y: state.vy,
    vx: -k * speed * state.vx,
    vy: -g - k * speed * state.vy,
  };
}

/** One classic RK4 step of size h for the drag equations of motion. */
function rk4Step(state: KinematicState, h: number, g: number, k: number): KinematicState {
  const k1 = derivative(state, g, k);
  const s2: KinematicState = {
    x: state.x + 0.5 * h * k1.x,
    y: state.y + 0.5 * h * k1.y,
    vx: state.vx + 0.5 * h * k1.vx,
    vy: state.vy + 0.5 * h * k1.vy,
  };
  const k2 = derivative(s2, g, k);
  const s3: KinematicState = {
    x: state.x + 0.5 * h * k2.x,
    y: state.y + 0.5 * h * k2.y,
    vx: state.vx + 0.5 * h * k2.vx,
    vy: state.vy + 0.5 * h * k2.vy,
  };
  const k3 = derivative(s3, g, k);
  const s4: KinematicState = {
    x: state.x + h * k3.x,
    y: state.y + h * k3.y,
    vx: state.vx + h * k3.vx,
    vy: state.vy + h * k3.vy,
  };
  const k4 = derivative(s4, g, k);

  return {
    x: state.x + (h / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
    y: state.y + (h / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
    vx: state.vx + (h / 6) * (k1.vx + 2 * k2.vx + 2 * k3.vx + k4.vx),
    vy: state.vy + (h / 6) * (k1.vy + 2 * k2.vy + 2 * k3.vy + k4.vy),
  };
}

function toState(
  state: KinematicState,
  time: number,
  g: number,
  k: number,
  landed: boolean,
): ProjectileState {
  const speed = Math.hypot(state.vx, state.vy);
  return {
    time,
    x: state.x,
    y: state.y,
    vx: state.vx,
    vy: state.vy,
    ax: 0 - k * speed * state.vx,
    ay: -g - k * speed * state.vy,
    speed,
    landed,
  };
}

/** Integrate the drag model with fixed RK4 steps until touchdown. */
function simulateDrag(conditions: ProjectileConditions): ProjectileState[] {
  const g = clampMin(conditions.gravity, 0);
  const k = clampMin(conditions.drag, 0);
  const h0 = clampMin(conditions.height, 0);
  const { vx: vx0, vy: vy0 } = initialVelocities(conditions);

  // Launched along the ground with no upward motion: the flight is over at once.
  if (h0 <= 0 && vy0 <= 0) {
    const rest: KinematicState = { x: 0, y: 0, vx: vx0, vy: 0 };
    return [toState(rest, 0, g, k, true)];
  }

  let state: KinematicState = { x: 0, y: h0, vx: vx0, vy: vy0 };
  let time = 0;
  const states: ProjectileState[] = [toState(state, 0, g, k, false)];
  const dt = DRAG_TIME_STEP;
  const maxSteps = Math.ceil(MAX_FLIGHT_TIME / dt);

  for (let i = 0; i < maxSteps; i += 1) {
    const next = rk4Step(state, dt, g, k);

    if (next.y <= 0) {
      // Refine the touchdown instant inside this step with bisection so the
      // final height is exactly zero and the flight time is not quantised.
      let lo = 0;
      let hi = 1;
      for (let j = 0; j < 30; j += 1) {
        const mid = (lo + hi) / 2;
        const trial = rk4Step(state, dt * mid, g, k);
        if (trial.y > 0) lo = mid;
        else hi = mid;
      }
      const touchdown = rk4Step(state, dt * hi, g, k);
      const tLand = time + dt * hi;
      states.push(toState({ ...touchdown, y: 0 }, tLand, g, k, true));
      return states;
    }

    time += dt;
    state = next;
    states.push(toState(state, time, g, k, false));
  }

  // Unreachable for the supported inputs (gravity >= 0.5 m/s²), kept as a
  // safety net so the simulation can never run forever.
  const last = { ...states[states.length - 1], landed: true };
  states[states.length - 1] = last;
  return states;
}

function summarizeDrag(states: readonly ProjectileState[]): TrajectorySummary {
  const last = states[states.length - 1];
  let index = 0;
  for (let i = 1; i < states.length; i += 1) {
    if (states[i].y > states[index].y) index = i;
  }

  let apexY = states[index].y;
  let apexTime = states[index].time;
  let apexX = states[index].x;

  // Fit a parabola through the highest sample and its neighbours to recover
  // the true peak between samples, so the apex is not quantised to the step.
  if (index > 0 && index < states.length - 1) {
    const before = states[index - 1];
    const at = states[index];
    const after = states[index + 1];
    const denom = before.y - 2 * at.y + after.y;
    if (denom < -1e-12) {
      const fraction = Math.max(-1, Math.min(1, (before.y - after.y) / (2 * denom)));
      const step = fraction >= 0 ? after.time - at.time : at.time - before.time;
      const offset = fraction * step;
      apexY = at.y - (before.y - after.y) ** 2 / (8 * denom);
      apexTime = at.time + offset;
      apexX = at.x + at.vx * offset;
    }
  }

  return buildSummary(last.time, last.x, apexY, apexTime, apexX, last.vx, last.vy);
}

/** Linear interpolation between integration samples for the drag model. */
function interpolateDrag(
  states: readonly ProjectileState[],
  time: number,
  g: number,
  k: number,
): ProjectileState {
  const first = states[0];
  const last = states[states.length - 1];
  if (time <= 0) return first;
  if (!Number.isFinite(time) || time >= last.time) return last;

  let lo = 0;
  let hi = states.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (states[mid].time <= time) lo = mid;
    else hi = mid;
  }
  const a = states[lo];
  const b = states[hi];
  const span = b.time - a.time;
  const f = span > 0 ? (time - a.time) / span : 0;
  const vx = a.vx + (b.vx - a.vx) * f;
  const vy = a.vy + (b.vy - a.vy) * f;
  const speed = Math.hypot(vx, vy);

  return {
    time,
    x: a.x + (b.x - a.x) * f,
    y: Math.max(a.y + (b.y - a.y) * f, 0),
    vx,
    vy,
    ax: 0 - k * speed * vx,
    ay: -g - k * speed * vy,
    speed,
    landed: false,
  };
}

function decimate(states: readonly ProjectileState[], maxPoints: number): ProjectileState[] {
  if (states.length <= maxPoints) return [...states];
  const stride = Math.ceil((states.length - 1) / (maxPoints - 1));
  const out: ProjectileState[] = [];
  for (let i = 0; i < states.length; i += stride) out.push(states[i]);
  const last = states[states.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
}

/**
 * Build a complete trajectory: summary, drawing samples, and a state lookup
 * for any elapsed time. The ideal model stays analytic; air resistance uses
 * the separate numeric RK4 model.
 */
export function computeTrajectory(conditions: ProjectileConditions): Trajectory {
  const safe: ProjectileConditions = {
    ...conditions,
    speed: clampMin(conditions.speed, 0),
    gravity: clampMin(conditions.gravity, 0),
    height: clampMin(conditions.height, 0),
    drag: clampMin(conditions.drag, 0),
  };

  if (usesDrag(safe)) {
    const states = simulateDrag(safe);
    const summary = summarizeDrag(states);
    const points = decimate(states, MAX_DRAW_POINTS);
    return {
      conditions: safe,
      model: 'drag',
      summary,
      points,
      at: (time: number) => interpolateDrag(states, time, safe.gravity, safe.drag),
    };
  }

  const summary = idealSummary(safe);
  const horizon = Number.isFinite(summary.flightTime) ? summary.flightTime : 10;
  const count = 240;
  const points: ProjectileState[] = [];
  for (let i = 0; i <= count; i += 1) {
    points.push(idealStateAt((horizon / count) * i, safe));
  }

  return {
    conditions: safe,
    model: 'ideal',
    summary,
    points,
    at: (time: number) => idealStateAt(time, safe),
  };
}
