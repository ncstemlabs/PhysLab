/**
 * Friction — a block on a horizontal surface or on an inclined plane.
 *
 * CONVENTIONS
 * -----------
 * Masses are in kilograms (kg), forces in newtons (N), angles in degrees,
 * velocities in metres per second (m/s) and acceleration in m/s². The model
 * uses g = 9.81 m/s². It describes dry sliding friction between two surfaces
 * and neglects air resistance, rolling and deformation of the block.
 *
 * Horizontal surface, positive direction to the right:
 *   N = m·g
 *   f_s(max) = μ_s·N
 *   f_k = μ_k·N
 *   At rest: the block holds while |F_applied| ≤ f_s(max), and static
 *            friction matches the applied force: f_s = −F_applied.
 *   Above the limit: kinetic friction acts opposite the motion (or opposite
 *            the direction the block starts to move):
 *            F_net = F_applied − sign(direction)·f_k,  a = F_net / m.
 *
 * Inclined plane at angle θ, positive direction up the slope:
 *   N = m·g·cos θ
 *   F_parallel = m·g·sin θ        (always down the slope)
 *   F_perpendicular = m·g·cos θ   (into the slope)
 *   The block holds at rest while m·g·sin θ ≤ μ_s·m·g·cos θ, which is
 *   tan θ ≤ μ_s. The critical angle is θ_c = arctan(μ_s).
 *   Above the critical angle the block slides down with
 *   a = g·(sin θ − μ_k·cos θ), signed negative because it points down-slope.
 *   While moving, kinetic friction always opposes the velocity, including
 *   when a block is launched up the slope.
 *
 * Static friction and kinetic friction are never applied at the same time.
 * When the velocity reaches zero, the solver re-checks the static condition
 * before deciding whether the block holds or starts again. Coefficients are
 * clamped to 0…1.5 with μ_k ≤ μ_s, so impossible friction values cannot be
 * passed to the equations. Mass is kept above zero, so no step divides by 0.
 */

export const FRICTION_GRAVITY = 9.81;
export const FRICTION_MASS_MIN = 0.5;
export const FRICTION_MASS_MAX = 50;
export const APPLIED_FORCE_MIN = -200;
export const APPLIED_FORCE_MAX = 200;
export const INCLINE_ANGLE_MIN = 0;
export const INCLINE_ANGLE_MAX = 60;
export const FRICTION_MU_MIN = 0;
export const FRICTION_MU_MAX = 1.5;

/** Velocities at or below this size are treated as rest, in m/s. */
const REST_EPSILON = 1e-9;
/** Tolerance for the static friction boundary, in newtons. */
const LIMIT_TOLERANCE = 1e-9;

export type SurfaceId = 'ice' | 'wood' | 'concrete' | 'rubber' | 'steel';

export interface SurfaceMaterial {
  id: SurfaceId;
  name: string;
  /** Coefficient of static friction, dimensionless. */
  muS: number;
  /** Coefficient of kinetic friction, dimensionless. */
  muK: number;
  /** Short note that describes the contacting pair and its limits. */
  note: string;
}

/**
 * Approximate dry-contact coefficients for five common surfaces. Values are
 * for teaching and comparison: real friction depends on the exact pair of
 * materials, surface finish, temperature, moisture, wear and environment.
 */
export const FRICTION_SURFACES: readonly SurfaceMaterial[] = [
  {
    id: 'ice',
    name: 'Ice',
    muS: 0.1,
    muK: 0.03,
    note: 'Ice on ice, clean and near 0 °C. Very low friction.',
  },
  {
    id: 'wood',
    name: 'Wood',
    muS: 0.5,
    muK: 0.3,
    note: 'Dry wood on wood. A common reference pair.',
  },
  {
    id: 'concrete',
    name: 'Concrete',
    muS: 0.8,
    muK: 0.65,
    note: 'A hard block on dry concrete. Rough contact.',
  },
  {
    id: 'rubber',
    name: 'Rubber',
    muS: 1.0,
    muK: 0.7,
    note: 'Dry rubber on a firm road-like surface. High grip.',
  },
  {
    id: 'steel',
    name: 'Steel',
    muS: 0.6,
    muK: 0.3,
    note: 'Clean, dry steel on steel. Moderate friction.',
  },
];

/** Surface preset by id. Unknown ids fall back to wood. */
export function surfaceFor(id: string): SurfaceMaterial {
  return FRICTION_SURFACES.find((surface) => surface.id === id) ?? FRICTION_SURFACES[1];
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

export function clampFrictionMass(mass: number): number {
  return clamp(finiteOr(mass, 1), FRICTION_MASS_MIN, FRICTION_MASS_MAX);
}

export function clampAppliedForce(force: number): number {
  return clamp(finiteOr(force, 0), APPLIED_FORCE_MIN, APPLIED_FORCE_MAX);
}

export function clampInclineAngle(angleDeg: number): number {
  return clamp(finiteOr(angleDeg, 0), INCLINE_ANGLE_MIN, INCLINE_ANGLE_MAX);
}

/**
 * Clamp both coefficients to 0…1.5 and enforce μ_k ≤ μ_s. A kinetic
 * coefficient above the static coefficient would mean that starting to move
 * needs less force than keeping the object moving, which this model rejects.
 */
export function normalizeFrictionCoefficients(
  muS: number,
  muK: number,
): { muS: number; muK: number } {
  const staticValue = clamp(finiteOr(muS, 0), FRICTION_MU_MIN, FRICTION_MU_MAX);
  const kineticValue = Math.min(
    clamp(finiteOr(muK, 0), FRICTION_MU_MIN, FRICTION_MU_MAX),
    staticValue,
  );
  return { muS: staticValue, muK: kineticValue };
}

/** Critical angle θ_c = arctan(μ_s), in degrees. */
export function criticalAngle(muS: number): number {
  const { muS: safeMuS } = normalizeFrictionCoefficients(muS, 0);
  return (Math.atan(safeMuS) * 180) / Math.PI;
}

export type FrictionRegime = 'static' | 'kinetic';
export type FrictionMotion = 'rest' | 'starting' | 'sliding';

interface FrictionDynamicsBase {
  mode: 'horizontal' | 'incline';
  mass: number;
  gravity: number;
  muS: number;
  muK: number;
  /** Signed velocity in the model axis, in m/s. */
  velocity: number;
  /** Weight m·g, in N. */
  weight: number;
  /** Normal force, in N. */
  normal: number;
  /** Static friction limit μ_s·N, in N. */
  maxStatic: number;
  /** Kinetic friction magnitude μ_k·N, in N. */
  kineticMagnitude: number;
  /** Signed friction force along the model axis, in N. */
  friction: number;
  /** Signed net force along the model axis, in N. */
  net: number;
  /** Signed acceleration along the model axis, in m/s². */
  acceleration: number;
  regime: FrictionRegime;
  motion: FrictionMotion;
  /** Direction of motion, or of the impending motion when starting. 0 at rest. */
  direction: -1 | 0 | 1;
}

export interface HorizontalDynamics extends FrictionDynamicsBase {
  mode: 'horizontal';
  /** Signed applied force, positive to the right, in N. */
  appliedForce: number;
}

export interface InclineDynamics extends FrictionDynamicsBase {
  mode: 'incline';
  angleDeg: number;
  angleRad: number;
  /** Component of weight along the slope, magnitude m·g·sin θ, in N. */
  parallel: number;
  /** Component of weight into the slope, magnitude m·g·cos θ, in N. */
  perpendicular: number;
  /** Signed gravity component along the axis (+ up-slope), in N. */
  gravityParallel: number;
  /** Sign of the gravity component along the slope is always down-slope. */
  staticConditionHolds: boolean;
  tanTheta: number;
  criticalAngleDeg: number;
  /** There is no applied push on the free inclined plane. */
  appliedForce: 0;
}

export type FrictionDynamics = HorizontalDynamics | InclineDynamics;

export interface HorizontalInput {
  mass: number;
  appliedForce: number;
  muS: number;
  muK: number;
  /** Signed velocity, positive to the right. Defaults to 0. */
  velocity?: number;
}

export interface InclineInput {
  mass: number;
  angleDeg: number;
  muS: number;
  muK: number;
  /** Signed velocity, positive up the slope. Defaults to 0. */
  velocity?: number;
}

export interface MotionState {
  /** Signed position along the model axis, in metres. */
  position: number;
  /** Signed velocity along the model axis, in m/s. */
  velocity: number;
}

/**
 * Forces on a block on a horizontal surface at one instant. The velocity
 * decides which direction kinetic friction points while the block is moving.
 */
export function analyzeHorizontal(input: HorizontalInput): HorizontalDynamics {
  const mass = clampFrictionMass(input.mass);
  const appliedForce = clampAppliedForce(input.appliedForce);
  const { muS, muK } = normalizeFrictionCoefficients(input.muS, input.muK);
  const velocity = finiteOr(input.velocity ?? 0, 0);
  const weight = mass * FRICTION_GRAVITY;
  const normal = weight;
  const maxStatic = muS * normal;
  const kineticMagnitude = muK * normal;
  const appliedSize = Math.abs(appliedForce);

  let regime: FrictionRegime;
  let motion: FrictionMotion;
  let direction: -1 | 0 | 1;
  let friction: number;
  let net: number;
  let acceleration: number;

  if (Math.abs(velocity) <= REST_EPSILON) {
    if (appliedSize <= maxStatic + LIMIT_TOLERANCE) {
      // Static friction adjusts to match the push and keeps the net force zero.
      regime = 'static';
      motion = 'rest';
      direction = 0;
      friction = -appliedForce;
      net = 0;
      acceleration = 0;
    } else {
      // The push is above the static limit: the block starts to slide.
      const travel = appliedForce >= 0 ? 1 : -1;
      regime = 'kinetic';
      motion = 'starting';
      direction = travel;
      friction = -travel * kineticMagnitude;
      net = appliedForce + friction;
      acceleration = net / mass;
    }
  } else {
    const travel = velocity > 0 ? 1 : -1;
    regime = 'kinetic';
    motion = 'sliding';
    direction = travel;
    friction = -travel * kineticMagnitude;
    net = appliedForce + friction;
    acceleration = net / mass;
  }

  return {
    mode: 'horizontal',
    mass,
    gravity: FRICTION_GRAVITY,
    muS,
    muK,
    velocity,
    weight,
    appliedForce,
    normal,
    maxStatic,
    kineticMagnitude,
    friction: clean(friction),
    net: clean(net),
    acceleration: clean(acceleration),
    regime,
    motion,
    direction,
  };
}

/**
 * Forces on a block on an inclined plane at one instant. Positive is up the
 * slope. Without an applied push, gravity pulls the block down the slope. If
 * the velocity is nonzero, kinetic friction always opposes it.
 */
export function analyzeIncline(input: InclineInput): InclineDynamics {
  const mass = clampFrictionMass(input.mass);
  const angleDeg = clampInclineAngle(input.angleDeg);
  const { muS, muK } = normalizeFrictionCoefficients(input.muS, input.muK);
  const velocity = finiteOr(input.velocity ?? 0, 0);
  const angleRad = (angleDeg * Math.PI) / 180;
  const weight = mass * FRICTION_GRAVITY;
  const normal = weight * Math.cos(angleRad);
  const parallel = weight * Math.sin(angleRad);
  const perpendicular = normal;
  const maxStatic = muS * normal;
  const kineticMagnitude = muK * normal;
  const tanTheta = Math.tan(angleRad);
  const staticConditionHolds = parallel <= maxStatic + LIMIT_TOLERANCE;
  const criticalAngleDeg = criticalAngle(muS);

  let regime: FrictionRegime;
  let motion: FrictionMotion;
  let direction: -1 | 0 | 1;
  let friction: number;
  let net: number;
  let acceleration: number;

  if (Math.abs(velocity) <= REST_EPSILON) {
    if (staticConditionHolds) {
      // Static friction matches the downhill pull: tan θ ≤ μ_s.
      regime = 'static';
      motion = 'rest';
      direction = 0;
      friction = parallel;
      net = 0;
      acceleration = 0;
    } else {
      // The slope is steeper than the critical angle: the block starts down.
      regime = 'kinetic';
      motion = 'starting';
      direction = -1;
      friction = kineticMagnitude;
      net = -parallel + friction;
      acceleration = net / mass;
    }
  } else if (velocity > 0) {
    // Moving up the slope: gravity and kinetic friction both point down-slope.
    regime = 'kinetic';
    motion = 'sliding';
    direction = 1;
    friction = -kineticMagnitude;
    net = -parallel - kineticMagnitude;
    acceleration = net / mass;
  } else {
    // Moving down the slope: kinetic friction points up-slope.
    regime = 'kinetic';
    motion = 'sliding';
    direction = -1;
    friction = kineticMagnitude;
    net = -parallel + friction;
    acceleration = net / mass;
  }

  return {
    mode: 'incline',
    mass,
    gravity: FRICTION_GRAVITY,
    muS,
    muK,
    velocity,
    weight,
    appliedForce: 0,
    normal,
    maxStatic,
    kineticMagnitude,
    friction: clean(friction),
    net: clean(net),
    acceleration: clean(acceleration),
    regime,
    motion,
    direction,
    angleDeg,
    angleRad,
    parallel,
    perpendicular,
    gravityParallel: -parallel,
    staticConditionHolds,
    tanTheta,
    criticalAngleDeg,
  };
}

/**
 * Advance a constant-force motion by dt seconds. The acceleration is piecewise
 * constant, so each segment is solved exactly; when the velocity would cross
 * zero inside the step, the solver stops at that instant and asks for the
 * acceleration again. This prevents static and kinetic friction from acting
 * together and stops a block from jittering around zero velocity.
 */
function integrateMotion(
  position: number,
  velocity: number,
  dt: number,
  accelerationAt: (velocity: number) => number,
): MotionState {
  let x = finiteOr(position, 0);
  let v = finiteOr(velocity, 0);
  let remaining = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 600) : 0;
  let guard = 0;

  while (remaining > 1e-12 && guard < 12) {
    guard += 1;
    const a = accelerationAt(v);
    if (!Number.isFinite(a)) break;

    if (Math.abs(v) <= REST_EPSILON) {
      if (Math.abs(a) <= 1e-12) {
        v = 0;
        break;
      }
      // Starts from rest and keeps the same constant acceleration in this step.
      x += 0.5 * a * remaining * remaining;
      v = a * remaining;
      remaining = 0;
      break;
    }

    // Time until the velocity reaches zero if acceleration opposes motion.
    const stopTime = a * v < 0 ? -v / a : Number.POSITIVE_INFINITY;
    if (stopTime <= remaining + 1e-12) {
      const t = Math.max(0, Math.min(stopTime, remaining));
      x += v * t + 0.5 * a * t * t;
      v = 0;
      remaining -= t;
    } else {
      x += v * remaining + 0.5 * a * remaining * remaining;
      v += a * remaining;
      remaining = 0;
    }
  }

  if (Math.abs(v) < REST_EPSILON) v = 0;
  return { position: x, velocity: v };
}

/** Advance a horizontal block by dt seconds with constant inputs. */
export function advanceHorizontal(
  state: MotionState,
  input: HorizontalInput,
  dt: number,
): MotionState {
  return integrateMotion(state.position, state.velocity, dt, (velocity) =>
    analyzeHorizontal({ ...input, velocity }).acceleration,
  );
}

/** Advance a block on an inclined plane by dt seconds with constant inputs. */
export function advanceIncline(
  state: MotionState,
  input: InclineInput,
  dt: number,
): MotionState {
  return integrateMotion(state.position, state.velocity, dt, (velocity) =>
    analyzeIncline({ ...input, velocity }).acceleration,
  );
}

export interface SurfaceComparisonRow {
  surface: SurfaceMaterial;
  dynamics: HorizontalDynamics;
  /** True when the applied force is larger than the static limit. */
  moves: boolean;
}

/** Compare the same block and push on several surfaces, at rest. */
export function compareSurfaces(
  mass: number,
  appliedForce: number,
  surfaces: readonly SurfaceMaterial[] = FRICTION_SURFACES,
): SurfaceComparisonRow[] {
  return surfaces.map((surface) => {
    const dynamics = analyzeHorizontal({
      mass,
      appliedForce,
      muS: surface.muS,
      muK: surface.muK,
      velocity: 0,
    });
    return { surface, dynamics, moves: dynamics.regime === 'kinetic' };
  });
}
