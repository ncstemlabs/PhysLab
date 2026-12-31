/**
 * Collisions — one-dimensional impacts in an isolated, frictionless system.
 *
 * CONVENTIONS
 * -----------
 * Positions are measured in metres along a horizontal track; positive points
 * right. Velocities are signed (m/s): positive moves right, negative moves
 * left. Masses are in kilograms and kinetic energy is in joules.
 *
 * MOMENTUM AND ENERGY
 * -------------------
 *   p  = m·v                 momentum, a signed quantity (kg·m/s)
 *   KE = ½·m·v²              kinetic energy, always non-negative (J)
 *
 * COEFFICIENT OF RESTITUTION
 * --------------------------
 *   e = (v₂ − v₁) / (u₁ − u₂)      relative separation speed / approach speed
 *
 * For two objects with masses m₁, m₂ and initial velocities u₁, u₂, momentum
 * is conserved and the relative velocity reverses with a factor e:
 *
 *   m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂
 *   v₂ − v₁ = e·(u₁ − u₂)
 *
 * Solving those two equations gives the final velocities used everywhere:
 *
 *   v₁ = [(m₁ − e·m₂)u₁ + (1 + e)m₂u₂] / (m₁ + m₂)
 *   v₂ = [(1 + e)m₁u₁ + (m₂ − e·m₁)u₂] / (m₁ + m₂)
 *
 *   e = 1  elastic             momentum and kinetic energy conserved
 *   0 < e < 1 inelastic        momentum conserved, kinetic energy falls
 *   e = 0  perfectly inelastic both objects share one final velocity
 *
 * Objects are treated as smooth 1D bodies. Their drawn size grows with mass:
 * radius = 0.38 + 0.30·∛m, so volume (∝ r³) follows mass. Contact happens when
 * the surface gap closes, and the collision is resolved once at the exact
 * contact time. After that the objects separate (or stay in contact when
 * e = 0) with constant velocities, so the same pair can never collide twice.
 */

export const COLLISION_MASS_MIN = 0.1;
export const COLLISION_MASS_MAX = 20;
export const COLLISION_VELOCITY_MIN = -15;
export const COLLISION_VELOCITY_MAX = 15;
export const COLLISION_RESTITUTION_MIN = 0;
export const COLLISION_RESTITUTION_MAX = 1;
/** Smallest restitution selectable for an inelastic collision (0 < e < 1). */
export const COLLISION_INELASTIC_MIN = 0.05;
/** Largest restitution selectable for an inelastic collision (0 < e < 1). */
export const COLLISION_INELASTIC_MAX = 0.95;
export const COLLISION_INELASTIC_DEFAULT = 0.5;
/** Visible half-width of the track, in metres: the view spans −10 m to +10 m. */
export const COLLISION_TRACK_HALF_WIDTH = 10;
export const COLLISION_POSITION_A_MIN = -9;
export const COLLISION_POSITION_A_MAX = -1.5;
export const COLLISION_POSITION_B_MIN = 1.5;
export const COLLISION_POSITION_B_MAX = 9;

const EPSILON = 1e-9;
/** Shortest time a run stays active after the first object would exit. */
const MIN_RUN_TIME = 0.8;
/** Longest time the simulation runs after the impact. */
const MAX_POST_IMPACT_TIME = 6;
/** Run length when nothing can leave the track or collide. */
const IDLE_RUN_TIME = 1.6;

export type CollisionKind = 'elastic' | 'inelastic' | 'perfectly-inelastic';

function clampRestitution(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, COLLISION_RESTITUTION_MIN), COLLISION_RESTITUTION_MAX);
}

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

/** Effective restitution for one of the three collision types. */
export function restitutionFor(
  kind: CollisionKind,
  value: number = COLLISION_INELASTIC_DEFAULT,
): number {
  if (kind === 'elastic') return 1;
  if (kind === 'perfectly-inelastic') return 0;
  const safe = finiteOr(value, COLLISION_INELASTIC_DEFAULT);
  return Math.min(Math.max(safe, COLLISION_INELASTIC_MIN), COLLISION_INELASTIC_MAX);
}

/** Momentum p = m·v, signed (kg·m/s). */
export function momentum(mass: number, velocity: number): number {
  return mass * velocity;
}

/** Kinetic energy KE = ½·m·v², in joules. */
export function kineticEnergy(mass: number, velocity: number): number {
  return 0.5 * mass * velocity * velocity;
}

/**
 * Drawn (and contact) radius in metres. The cube-root relation keeps volume
 * proportional to mass, so a heavier object is visibly larger without
 * swallowing the track.
 */
export function objectRadius(mass: number): number {
  const safe = Math.max(finiteOr(mass, 0), 0);
  return 0.38 + 0.3 * Math.cbrt(safe);
}

export interface FinalVelocities {
  vA: number;
  vB: number;
}

/**
 * Final velocities for an isolated 1D collision with restitution e.
 * Positive masses and 0 ≤ e ≤ 1 are enforced so the formula can never divide
 * by zero or return NaN.
 */
export function finalVelocities(
  massA: number,
  velocityA: number,
  massB: number,
  velocityB: number,
  restitution: number,
): FinalVelocities {
  const a = Math.max(finiteOr(massA, EPSILON), EPSILON);
  const b = Math.max(finiteOr(massB, EPSILON), EPSILON);
  const e = clampRestitution(restitution);
  const uA = finiteOr(velocityA, 0);
  const uB = finiteOr(velocityB, 0);
  const total = a + b;
  return {
    vA: ((a - e * b) * uA + (1 + e) * b * uB) / total,
    vB: ((1 + e) * a * uA + (b - e * a) * uB) / total,
  };
}

/**
 * Coefficient of restitution from before/after velocities:
 * e = (v₂ − v₁) / (u₁ − u₂). Returns null when the objects have no relative
 * velocity before the collision.
 */
export function restitutionFromVelocities(
  velocityA: number,
  velocityB: number,
  afterA: number,
  afterB: number,
): number | null {
  const closing = velocityA - velocityB;
  if (Math.abs(closing) < EPSILON) return null;
  return (afterB - afterA) / closing;
}

/**
 * Kinetic energy converted to other forms in a collision:
 * ΔKE = ½·μ·(1 − e²)·(u₁ − u₂)², where μ = m₁m₂/(m₁ + m₂).
 */
export function energyLoss(
  massA: number,
  velocityA: number,
  massB: number,
  velocityB: number,
  restitution: number,
): number {
  const a = Math.max(finiteOr(massA, EPSILON), EPSILON);
  const b = Math.max(finiteOr(massB, EPSILON), EPSILON);
  const e = clampRestitution(restitution);
  const reduced = (a * b) / (a + b);
  const relative = finiteOr(velocityA, 0) - finiteOr(velocityB, 0);
  return 0.5 * reduced * (1 - e * e) * relative * relative;
}

export interface SystemState {
  velocityA: number;
  velocityB: number;
  momentumA: number;
  momentumB: number;
  totalMomentum: number;
  kineticEnergyA: number;
  kineticEnergyB: number;
  totalKineticEnergy: number;
}

/** Every measured quantity for a pair of objects moving at vA and vB. */
export function systemState(
  massA: number,
  velocityA: number,
  massB: number,
  velocityB: number,
): SystemState {
  const momentumA = momentum(massA, velocityA);
  const momentumB = momentum(massB, velocityB);
  const kineticEnergyA = kineticEnergy(massA, velocityA);
  const kineticEnergyB = kineticEnergy(massB, velocityB);
  return {
    velocityA,
    velocityB,
    momentumA,
    momentumB,
    totalMomentum: momentumA + momentumB,
    kineticEnergyA,
    kineticEnergyB,
    totalKineticEnergy: kineticEnergyA + kineticEnergyB,
  };
}

export interface CollisionParams {
  massA: number;
  /** Signed initial velocity of A, in m/s. */
  velocityA: number;
  /** Initial centre position of A, in metres. */
  positionA: number;
  massB: number;
  /** Signed initial velocity of B, in m/s. */
  velocityB: number;
  /** Initial centre position of B, in metres. */
  positionB: number;
  /** Coefficient of restitution e, 0 ≤ e ≤ 1. */
  restitution: number;
}

export interface CollisionSnapshot extends SystemState {
  /** Elapsed simulated time, in seconds. */
  time: number;
  /** Centre position of A, in metres. */
  xA: number;
  /** Centre position of B, in metres. */
  xB: number;
  /** True once the contact instant has been reached. */
  collided: boolean;
  phase: 'before' | 'after';
}

export interface CollisionScenario {
  /** Sanitised inputs used for every calculation. */
  params: CollisionParams;
  /** Effective restitution e after clamping. */
  restitution: number;
  radiusA: number;
  radiusB: number;
  /** True when the objects approach and make contact. */
  willCollide: boolean;
  /** Contact time in seconds, or null when the objects never meet. */
  impactTime: number | null;
  /** Centre positions at the contact instant, in metres. */
  impactXA: number;
  impactXB: number;
  /** Point where the surfaces touch at the contact instant, in metres. */
  impactX: number;
  /** State before the collision (the initial state). */
  before: SystemState;
  /** State just after the collision; equal to `before` when no contact occurs. */
  after: SystemState;
  /** |total momentum after − total momentum before|, in kg·m/s. */
  momentumError: number;
  /** Total kinetic energy after − before, in joules (≤ 0). */
  kineticEnergyChange: number;
  /** Kinetic energy lost in the collision, in joules (≥ 0). */
  kineticEnergyLost: number;
  /** Time at which the run stops, in seconds. */
  endTime: number;
  /** Exact state at any elapsed simulated time. */
  stateAt: (time: number) => CollisionSnapshot;
}

/** Time for an object's outer edge to reach the end of the visible track. */
function exitTime(position: number, velocity: number, radius: number): number {
  const limit = Math.max(COLLISION_TRACK_HALF_WIDTH - radius, 0);
  if (velocity > EPSILON) return Math.max((limit - position) / velocity, 0);
  if (velocity < -EPSILON) return Math.max((-limit - position) / velocity, 0);
  return Number.POSITIVE_INFINITY;
}

function clampRunLength(value: number): number {
  return Math.min(Math.max(value, MIN_RUN_TIME), MAX_POST_IMPACT_TIME);
}

/**
 * Solve a complete collision scenario once. All later states come from this
 * closed-form solution, so rendering and readouts read the same exact values.
 */
export function buildCollisionScenario(params: CollisionParams): CollisionScenario {
  const massA = Math.max(finiteOr(params.massA, COLLISION_MASS_MIN), 1e-6);
  const massB = Math.max(finiteOr(params.massB, COLLISION_MASS_MIN), 1e-6);
  const velocityA = finiteOr(params.velocityA, 0);
  const velocityB = finiteOr(params.velocityB, 0);
  const positionA = finiteOr(params.positionA, 0);
  const positionB = finiteOr(params.positionB, 0);
  const restitution = clampRestitution(params.restitution);
  const safe: CollisionParams = {
    massA,
    velocityA,
    positionA,
    massB,
    velocityB,
    positionB,
    restitution,
  };

  const radiusA = objectRadius(massA);
  const radiusB = objectRadius(massB);
  const before = systemState(massA, velocityA, massB, velocityB);

  // Signed distance from A to B: order = +1 when B is to the right of A.
  const delta = positionB - positionA;
  const order = delta >= 0 ? 1 : -1;
  const gap = Math.abs(delta) - (radiusA + radiusB);
  // Closing speed is positive only when the surface gap is shrinking.
  const closingSpeed = order * (velocityA - velocityB);
  const approaching = closingSpeed > EPSILON;
  const willCollide = approaching;
  const impactTime = approaching ? (gap > EPSILON ? gap / closingSpeed : 0) : null;

  const solved = finalVelocities(massA, velocityA, massB, velocityB, restitution);
  const afterVelocityA = willCollide ? solved.vA : velocityA;
  const afterVelocityB = willCollide ? solved.vB : velocityB;
  const after = systemState(massA, afterVelocityA, massB, afterVelocityB);

  const contactTime = impactTime ?? 0;
  const impactXA = positionA + velocityA * contactTime;
  const impactXB = positionB + velocityB * contactTime;
  const impactX = impactXA + order * radiusA;

  const momentumError = Math.abs(after.totalMomentum - before.totalMomentum);
  const kineticEnergyChange = after.totalKineticEnergy - before.totalKineticEnergy;
  const kineticEnergyLost = Math.max(-kineticEnergyChange, 0);

  let endTime: number;
  if (willCollide) {
    const firstExit = Math.min(
      exitTime(impactXA, afterVelocityA, radiusA),
      exitTime(impactXB, afterVelocityB, radiusB),
    );
    const postImpact = Number.isFinite(firstExit) ? clampRunLength(firstExit) : IDLE_RUN_TIME;
    endTime = contactTime + postImpact;
  } else {
    const firstExit = Math.min(
      exitTime(positionA, velocityA, radiusA),
      exitTime(positionB, velocityB, radiusB),
    );
    endTime = Number.isFinite(firstExit) ? clampRunLength(firstExit) : IDLE_RUN_TIME;
  }

  const stateAt = (time: number): CollisionSnapshot => {
    const t = Math.max(finiteOr(time, 0), 0);
    if (willCollide && impactTime !== null && t >= impactTime) {
      const since = t - impactTime;
      const live = after;
      return {
        time: t,
        xA: impactXA + afterVelocityA * since,
        xB: impactXB + afterVelocityB * since,
        velocityA: live.velocityA,
        velocityB: live.velocityB,
        momentumA: live.momentumA,
        momentumB: live.momentumB,
        totalMomentum: live.totalMomentum,
        kineticEnergyA: live.kineticEnergyA,
        kineticEnergyB: live.kineticEnergyB,
        totalKineticEnergy: live.totalKineticEnergy,
        collided: true,
        phase: 'after',
      };
    }
    const live = before;
    return {
      time: t,
      xA: positionA + velocityA * t,
      xB: positionB + velocityB * t,
      velocityA: live.velocityA,
      velocityB: live.velocityB,
      momentumA: live.momentumA,
      momentumB: live.momentumB,
      totalMomentum: live.totalMomentum,
      kineticEnergyA: live.kineticEnergyA,
      kineticEnergyB: live.kineticEnergyB,
      totalKineticEnergy: live.totalKineticEnergy,
      collided: false,
      phase: 'before',
    };
  };

  return {
    params: safe,
    restitution,
    radiusA,
    radiusB,
    willCollide,
    impactTime,
    impactXA,
    impactXB,
    impactX,
    before,
    after,
    momentumError,
    kineticEnergyChange,
    kineticEnergyLost,
    endTime,
    stateAt,
  };
}
