import {
  CIRCULAR_DURATION_MAX,
  CIRCULAR_DURATION_MIN,
  CIRCULAR_MASS_MAX,
  CIRCULAR_MASS_MIN,
  CIRCULAR_RADIUS_MAX,
  CIRCULAR_RADIUS_MIN,
  CIRCULAR_SPEED_MAX,
  CIRCULAR_SPEED_MIN,
  CIRCULAR_TANGENTIAL_ACCEL_MAX,
  CIRCULAR_TANGENTIAL_ACCEL_MIN,
  angularVelocityMagnitude,
  clampCircularDirection,
  clampCircularDuration,
  clampCircularMass,
  clampCircularRadius,
  clampCircularSpeed,
  clampCircularTangentialAcceleration,
  normalizeCircularObjectParams,
  tangentialSpeed,
  type RotationDirection,
} from '../../../physics/circular';

export {
  CIRCULAR_DURATION_MAX,
  CIRCULAR_DURATION_MIN,
  CIRCULAR_MASS_MAX,
  CIRCULAR_MASS_MIN,
  CIRCULAR_RADIUS_MAX,
  CIRCULAR_RADIUS_MIN,
  CIRCULAR_SPEED_MAX,
  CIRCULAR_SPEED_MIN,
  CIRCULAR_TANGENTIAL_ACCEL_MAX,
  CIRCULAR_TANGENTIAL_ACCEL_MIN,
};

/** Playback speeds, in simulated seconds per real second. */
export const SIM_SPEEDS = [0.25, 0.5, 1, 2] as const;
export type SimSpeed = (typeof SIM_SPEEDS)[number];

/** Fixed simulation clock step, in simulated seconds. */
export const FIXED_STEP = 1 / 120;
/** Simulated time advanced by the Step forward button, in seconds. */
export const STEP_SIZE = 0.1;
/** Simulated time between recorded graph samples, in seconds. */
export const SAMPLE_INTERVAL = 0.05;
/** Simulated time between ghost trail marks, in seconds. */
export const TRAIL_INTERVAL = 0.5;

export type ObjectId = 'A' | 'B';
export type CircularControlMode = 'speed' | 'omega';
export type CircularMotionMode = 'uniform' | 'nonUniform';

export interface CircularObjectConfig {
  /** Mass in kilograms, 0.1…20 kg. */
  mass: number;
  /** Radius in metres, 0.2…20 m. */
  radius: number;
  /** Tangential speed at t = 0, in m/s, 0.1…30 m/s. */
  speed: number;
  direction: RotationDirection;
}

export interface CircularSimConfig {
  comparison: boolean;
  motionMode: CircularMotionMode;
  /** Whether the speed controls edit tangential speed v or angular velocity ω. */
  controlMode: CircularControlMode;
  /** Tangential acceleration dv/dt in m/s², used in non-uniform mode. */
  tangentialAcceleration: number;
  duration: number;
  a: CircularObjectConfig;
  b: CircularObjectConfig;
}

export interface CircularObjectMeta {
  id: ObjectId;
  label: string;
  short: string;
  color: string;
}

export const OBJECT_A_COLOR = '#4cc9f0';
export const OBJECT_B_COLOR = '#ff9f6e';

export const CIRCULAR_OBJECTS: readonly CircularObjectMeta[] = [
  { id: 'A', label: 'Object A', short: 'A', color: OBJECT_A_COLOR },
  { id: 'B', label: 'Object B', short: 'B', color: OBJECT_B_COLOR },
];

/** Vector colours, shared by the canvas, legend and display toggles. */
export const CIRCULAR_COLORS = {
  velocity: '#3fe0cf',
  centripetal: '#ff8b9e',
  force: '#b58cff',
  tangential: '#f7d56b',
  total: '#8ee08a',
  trail: '#a6b7cc',
} as const;

export interface CircularViewOptions {
  velocity: boolean;
  centripetal: boolean;
  force: boolean;
  tangential: boolean;
  total: boolean;
  trail: boolean;
}

export const DEFAULT_VIEW: CircularViewOptions = {
  velocity: true,
  centripetal: true,
  force: true,
  tangential: true,
  total: true,
  trail: false,
};

export interface CircularViewToggle {
  key: keyof CircularViewOptions;
  label: string;
  name: string;
  color: string;
  onlyNonUniform?: boolean;
}

export const VIEW_TOGGLES: readonly CircularViewToggle[] = [
  {
    key: 'velocity',
    label: 'Velocity',
    name: 'Tangential velocity vector',
    color: CIRCULAR_COLORS.velocity,
  },
  {
    key: 'centripetal',
    label: 'Centripetal a',
    name: 'Centripetal acceleration vector',
    color: CIRCULAR_COLORS.centripetal,
  },
  {
    key: 'force',
    label: 'Net force',
    name: 'Net centripetal force vector',
    color: CIRCULAR_COLORS.force,
  },
  {
    key: 'tangential',
    label: 'Tangential a',
    name: 'Tangential acceleration vector',
    color: CIRCULAR_COLORS.tangential,
    onlyNonUniform: true,
  },
  {
    key: 'total',
    label: 'Total a',
    name: 'Total acceleration vector',
    color: CIRCULAR_COLORS.total,
    onlyNonUniform: true,
  },
  {
    key: 'trail',
    label: 'Vector trail',
    name: 'Ghost velocity and centripetal arrows from earlier times',
    color: CIRCULAR_COLORS.trail,
  },
];

export const DEFAULT_OBJECT_A: CircularObjectConfig = {
  mass: 2,
  radius: 3,
  speed: 6,
  direction: 'ccw',
};

export const DEFAULT_OBJECT_B: CircularObjectConfig = {
  mass: 2,
  radius: 6,
  speed: 4,
  direction: 'cw',
};

export const DEFAULT_DURATION = 10;

interface CircularConfigOptions {
  duration?: number;
  motionMode?: CircularMotionMode;
  controlMode?: CircularControlMode;
  tangentialAcceleration?: number;
}

/** A clean, clamped object setup. */
export function circularObject(patch: Partial<CircularObjectConfig> = {}): CircularObjectConfig {
  return normalizeCircularObjectParams({
    mass: patch.mass ?? DEFAULT_OBJECT_A.mass,
    radius: patch.radius ?? DEFAULT_OBJECT_A.radius,
    speed: patch.speed ?? DEFAULT_OBJECT_A.speed,
    direction: patch.direction ?? DEFAULT_OBJECT_A.direction,
  });
}

function baseConfig(options: CircularConfigOptions): Omit<CircularSimConfig, 'comparison' | 'a' | 'b'> {
  return {
    motionMode: options.motionMode === 'nonUniform' ? 'nonUniform' : 'uniform',
    controlMode: options.controlMode === 'omega' ? 'omega' : 'speed',
    tangentialAcceleration: clampCircularTangentialAcceleration(
      options.tangentialAcceleration ?? 0,
    ),
    duration: clampCircularDuration(options.duration ?? DEFAULT_DURATION),
  };
}

/** A single-object circular motion configuration. */
export function singleConfig(
  patch: Partial<CircularObjectConfig> = {},
  options: CircularConfigOptions = {},
): CircularSimConfig {
  return {
    comparison: false,
    ...baseConfig(options),
    a: normalizeCircularObjectParams({ ...DEFAULT_OBJECT_A, ...patch }),
    b: normalizeCircularObjectParams(DEFAULT_OBJECT_B),
  };
}

/** A two-object comparison configuration. */
export function compareConfig(
  aPatch: Partial<CircularObjectConfig> = {},
  bPatch: Partial<CircularObjectConfig> = {},
  options: CircularConfigOptions = {},
): CircularSimConfig {
  return {
    comparison: true,
    ...baseConfig(options),
    a: normalizeCircularObjectParams({ ...DEFAULT_OBJECT_A, ...aPatch }),
    b: normalizeCircularObjectParams({ ...DEFAULT_OBJECT_B, ...bPatch }),
  };
}

export const DEFAULT_CONFIG: CircularSimConfig = singleConfig();

/** Clamp every field so no invalid state can reach the simulator. */
export function normalizeSimConfig(config: CircularSimConfig): CircularSimConfig {
  return {
    comparison: Boolean(config.comparison),
    motionMode: config.motionMode === 'nonUniform' ? 'nonUniform' : 'uniform',
    controlMode: config.controlMode === 'omega' ? 'omega' : 'speed',
    tangentialAcceleration: clampCircularTangentialAcceleration(config.tangentialAcceleration),
    duration: clampCircularDuration(config.duration),
    a: normalizeCircularObjectParams(config.a),
    b: normalizeCircularObjectParams(config.b),
  };
}

export function activeObjectIds(config: Pick<CircularSimConfig, 'comparison'>): ObjectId[] {
  return config.comparison ? ['A', 'B'] : ['A'];
}

export function objectConfigFor(config: CircularSimConfig, id: ObjectId): CircularObjectConfig {
  return id === 'A' ? config.a : config.b;
}

export function objectMetaFor(id: ObjectId): CircularObjectMeta {
  return CIRCULAR_OBJECTS.find((item) => item.id === id) ?? CIRCULAR_OBJECTS[0];
}

/** Tangential acceleration used by the simulation: zero in uniform mode. */
export function effectiveTangentialAcceleration(config: CircularSimConfig): number {
  return config.motionMode === 'nonUniform'
    ? clampCircularTangentialAcceleration(config.tangentialAcceleration)
    : 0;
}

/** Replace one object's setup, keeping v = rω valid by construction. */
export function setCircularObject(
  config: CircularSimConfig,
  id: ObjectId,
  next: CircularObjectConfig,
): CircularSimConfig {
  const normalized = normalizeCircularObjectParams(next);
  return normalizeSimConfig({
    ...config,
    [id === 'A' ? 'a' : 'b']: normalized,
  });
}

export function changeCircularMass(
  config: CircularSimConfig,
  id: ObjectId,
  mass: number,
): CircularSimConfig {
  const current = objectConfigFor(config, id);
  return setCircularObject(config, id, { ...current, mass: clampCircularMass(mass) });
}

export function changeCircularSpeed(
  config: CircularSimConfig,
  id: ObjectId,
  speed: number,
): CircularSimConfig {
  const current = objectConfigFor(config, id);
  return setCircularObject(config, id, { ...current, speed: clampCircularSpeed(speed) });
}

/**
 * Change tangential speed through ω, keeping v = rω exact. The result is
 * clamped to the supported tangential speed range.
 */
export function changeCircularAngularVelocity(
  config: CircularSimConfig,
  id: ObjectId,
  angularVelocity: number,
): CircularSimConfig {
  const current = objectConfigFor(config, id);
  const nextSpeed = clampCircularSpeed(tangentialSpeed(current.radius, angularVelocity));
  return setCircularObject(config, id, { ...current, speed: nextSpeed });
}

/**
 * Change radius. In angular-velocity control mode, ω is held fixed and the
 * tangential speed is recalculated from v = rω (clamped to the speed range).
 */
export function changeCircularRadius(
  config: CircularSimConfig,
  id: ObjectId,
  radius: number,
): CircularSimConfig {
  const current = objectConfigFor(config, id);
  const nextRadius = clampCircularRadius(radius);
  const nextSpeed =
    config.controlMode === 'omega'
      ? clampCircularSpeed(nextRadius * angularVelocityMagnitude(current.speed, current.radius))
      : current.speed;
  return setCircularObject(config, id, { ...current, radius: nextRadius, speed: nextSpeed });
}

export function changeCircularDirection(
  config: CircularSimConfig,
  id: ObjectId,
  direction: RotationDirection,
): CircularSimConfig {
  const current = objectConfigFor(config, id);
  return setCircularObject(config, id, { ...current, direction: clampCircularDirection(direction) });
}

/** A readable slider step for angular velocity that depends on the radius. */
export function omegaSliderStep(radius: number): number {
  const r = clampCircularRadius(radius);
  const range = (CIRCULAR_SPEED_MAX - CIRCULAR_SPEED_MIN) / r;
  const raw = range / 100;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / magnitude;
  const nice = fraction <= 1.5 ? 1 : fraction <= 3 ? 2 : fraction <= 7 ? 5 : 10;
  return nice * magnitude;
}

export interface CircularPreset {
  id: string;
  /** Optional experiment label, for example "Experiment A". */
  tag?: string;
  label: string;
  hint: string;
  config: CircularSimConfig;
}

/** Quick single-object scenarios shown in the simulator controls. */
export const SINGLE_PRESETS: readonly CircularPreset[] = [
  {
    id: 'uniform-baseline',
    label: 'Uniform baseline',
    hint: 'm 2 kg · r 3 m · v 6 m/s · CCW',
    config: singleConfig(
      { mass: 2, radius: 3, speed: 6, direction: 'ccw' },
      { duration: 10 },
    ),
  },
  {
    id: 'speeding-up',
    label: 'Speeding up',
    hint: 'a_t +2 m/s² · v 6 → 26 m/s',
    config: singleConfig(
      { mass: 2, radius: 3, speed: 6, direction: 'ccw' },
      { duration: 10, motionMode: 'nonUniform', tangentialAcceleration: 2 },
    ),
  },
  {
    id: 'slowing-down',
    label: 'Slowing down',
    hint: 'a_t −2 m/s² · v 10 m/s → stops at 5 s',
    config: singleConfig(
      { mass: 2, radius: 4, speed: 10, direction: 'ccw' },
      { duration: 10, motionMode: 'nonUniform', tangentialAcceleration: -2 },
    ),
  },
  {
    id: 'clockwise-orbit',
    label: 'Clockwise orbit',
    hint: 'm 2 kg · r 4 m · v 8 m/s · CW',
    config: singleConfig(
      { mass: 2, radius: 4, speed: 8, direction: 'cw' },
      { duration: 10 },
    ),
  },
];

/** The four comparison experiments required by the Circular Motion lab. */
export const COMPARISON_PRESETS: readonly CircularPreset[] = [
  {
    id: 'same-speed-different-radii',
    tag: 'Experiment A',
    label: 'Same speed, different radii',
    hint: 'r 2 m vs 4 m · v 8 m/s · m 2 kg',
    config: compareConfig(
      { mass: 2, radius: 2, speed: 8, direction: 'ccw' },
      { mass: 2, radius: 4, speed: 8, direction: 'ccw' },
      { duration: 10 },
    ),
  },
  {
    id: 'same-radius-different-speeds',
    tag: 'Experiment B',
    label: 'Same radius, different speeds',
    hint: 'v 4 m/s vs 8 m/s · r 4 m · m 2 kg',
    config: compareConfig(
      { mass: 2, radius: 4, speed: 4, direction: 'ccw' },
      { mass: 2, radius: 4, speed: 8, direction: 'ccw' },
      { duration: 10 },
    ),
  },
  {
    id: 'same-acceleration-different-masses',
    tag: 'Experiment C',
    label: 'Same acceleration, different masses',
    hint: 'a_c 8 m/s² each · m 1 kg vs 5 kg',
    config: compareConfig(
      { mass: 1, radius: 2, speed: 4, direction: 'ccw' },
      { mass: 5, radius: 8, speed: 8, direction: 'ccw' },
      { duration: 10 },
    ),
  },
  {
    id: 'same-radius-omega-different-masses',
    tag: 'Experiment D',
    label: 'Same radius and ω, different masses',
    hint: 'r 4 m · ω 2 rad/s · m 1 kg vs 5 kg',
    config: compareConfig(
      { mass: 1, radius: 4, speed: 8, direction: 'ccw' },
      { mass: 5, radius: 4, speed: 8, direction: 'ccw' },
      { duration: 10, controlMode: 'omega' },
    ),
  },
];
