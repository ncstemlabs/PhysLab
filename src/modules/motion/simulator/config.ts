import {
  MOTION_ACCELERATION_MAX,
  MOTION_ACCELERATION_MIN,
  MOTION_DESTINATION_MAX,
  MOTION_DESTINATION_MIN,
  MOTION_DURATION_MAX,
  MOTION_DURATION_MIN,
  MOTION_POSITION_MAX,
  MOTION_POSITION_MIN,
  MOTION_VELOCITY_MAX,
  MOTION_VELOCITY_MIN,
  clampMotionAcceleration,
  clampMotionDestination,
  clampMotionDuration,
  clampMotionPosition,
  clampMotionVelocity,
} from '../../../physics/motion';

export {
  MOTION_ACCELERATION_MAX,
  MOTION_ACCELERATION_MIN,
  MOTION_DESTINATION_MAX,
  MOTION_DESTINATION_MIN,
  MOTION_DURATION_MAX,
  MOTION_DURATION_MIN,
  MOTION_POSITION_MAX,
  MOTION_POSITION_MIN,
  MOTION_VELOCITY_MAX,
  MOTION_VELOCITY_MIN,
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
/** Simulated time between history dots on the track, in seconds. */
export const STROBE_INTERVAL = 0.5;

export type ObjectId = 'A' | 'B';

export interface MotionObjectConfig {
  /** Initial position x₀ in metres, −50…+50 m. */
  initialPosition: number;
  /** Initial velocity v₀ in m/s, −20…+20 m/s. */
  initialVelocity: number;
  /** Constant acceleration a in m/s², −10…+10 m/s². */
  acceleration: number;
}

export interface MotionSimConfig {
  comparison: boolean;
  duration: number;
  a: MotionObjectConfig;
  b: MotionObjectConfig;
  /** Position used for the destination race in comparison mode, in metres. */
  destination: number;
}

export interface MotionObjectMeta {
  id: ObjectId;
  label: string;
  short: string;
  color: string;
}

export const OBJECT_A_COLOR = '#f2b45f';
export const OBJECT_B_COLOR = '#5b9dff';

export const MOTION_OBJECTS: readonly MotionObjectMeta[] = [
  { id: 'A', label: 'Object A', short: 'A', color: OBJECT_A_COLOR },
  { id: 'B', label: 'Object B', short: 'B', color: OBJECT_B_COLOR },
];

/** Arrow colours, shared by the canvas, legend and display toggles. */
export const MOTION_COLORS = {
  velocity: '#3fe0cf',
  acceleration: '#ff8b9e',
} as const;

export interface MotionViewOptions {
  velocity: boolean;
  acceleration: boolean;
  history: boolean;
}

export const DEFAULT_VIEW: MotionViewOptions = {
  velocity: true,
  acceleration: true,
  history: true,
};

export interface MotionViewToggle {
  key: keyof MotionViewOptions;
  label: string;
  name: string;
  color: string;
}

export const VIEW_TOGGLES: readonly MotionViewToggle[] = [
  {
    key: 'velocity',
    label: 'Velocity',
    name: 'Velocity vector arrow',
    color: MOTION_COLORS.velocity,
  },
  {
    key: 'acceleration',
    label: 'Acceleration',
    name: 'Acceleration vector arrow',
    color: MOTION_COLORS.acceleration,
  },
  {
    key: 'history',
    label: 'History',
    name: 'Recorded position history dots',
    color: '#a6b7cc',
  },
];

export const DEFAULT_OBJECT_A: MotionObjectConfig = {
  initialPosition: -30,
  initialVelocity: 6,
  acceleration: 1,
};

export const DEFAULT_OBJECT_B: MotionObjectConfig = {
  initialPosition: 0,
  initialVelocity: -4,
  acceleration: 0,
};

export const DEFAULT_DURATION = 8;
export const DEFAULT_DESTINATION = 20;

/** Build a clamped object setup from partial values. */
export function motionObject(patch: Partial<MotionObjectConfig> = {}): MotionObjectConfig {
  return {
    initialPosition: clampMotionPosition(patch.initialPosition ?? 0),
    initialVelocity: clampMotionVelocity(patch.initialVelocity ?? 0),
    acceleration: clampMotionAcceleration(patch.acceleration ?? 0),
  };
}

interface ConfigOptions {
  duration?: number;
  destination?: number;
}

/** A single-object configuration. Omitted fields keep the default setup. */
export function singleConfig(
  patch: Partial<MotionObjectConfig> = {},
  options: ConfigOptions = {},
): MotionSimConfig {
  return {
    comparison: false,
    duration: clampMotionDuration(options.duration ?? DEFAULT_DURATION),
    a: motionObject({ ...DEFAULT_OBJECT_A, ...patch }),
    b: motionObject(DEFAULT_OBJECT_B),
    destination: clampMotionDestination(options.destination ?? DEFAULT_DESTINATION),
  };
}

/** A two-object comparison configuration. */
export function compareConfig(
  aPatch: Partial<MotionObjectConfig> = {},
  bPatch: Partial<MotionObjectConfig> = {},
  options: ConfigOptions = {},
): MotionSimConfig {
  return {
    comparison: true,
    duration: clampMotionDuration(options.duration ?? DEFAULT_DURATION),
    a: motionObject({ ...DEFAULT_OBJECT_A, ...aPatch }),
    b: motionObject({ ...DEFAULT_OBJECT_B, ...bPatch }),
    destination: clampMotionDestination(options.destination ?? DEFAULT_DESTINATION),
  };
}

export const DEFAULT_CONFIG: MotionSimConfig = singleConfig();

/** Clamp every field so no invalid state can reach the simulator. */
export function normalizeSimConfig(config: MotionSimConfig): MotionSimConfig {
  return {
    comparison: Boolean(config.comparison),
    duration: clampMotionDuration(config.duration),
    a: motionObject(config.a),
    b: motionObject(config.b),
    destination: clampMotionDestination(config.destination),
  };
}

export function activeObjectIds(config: Pick<MotionSimConfig, 'comparison'>): ObjectId[] {
  return config.comparison ? ['A', 'B'] : ['A'];
}

export function objectConfigFor(config: MotionSimConfig, id: ObjectId): MotionObjectConfig {
  return id === 'A' ? config.a : config.b;
}

export function objectMetaFor(id: ObjectId): MotionObjectMeta {
  return MOTION_OBJECTS.find((item) => item.id === id) ?? MOTION_OBJECTS[0];
}

export interface MotionPreset {
  id: string;
  label: string;
  hint: string;
  config: MotionSimConfig;
}

/** The six single-object motion presets required by the Motion lab. */
export const SINGLE_PRESETS: readonly MotionPreset[] = [
  {
    id: 'stationary',
    label: 'Stationary object',
    hint: 'x₀ 0 m · v₀ 0 m/s · a 0 m/s²',
    config: singleConfig(
      { initialPosition: 0, initialVelocity: 0, acceleration: 0 },
      { duration: 10 },
    ),
  },
  {
    id: 'constant-velocity',
    label: 'Constant velocity',
    hint: 'v₀ +6 m/s · a 0 m/s² · steady motion right',
    config: singleConfig(
      { initialPosition: -20, initialVelocity: 6, acceleration: 0 },
      { duration: 10 },
    ),
  },
  {
    id: 'positive-acceleration',
    label: 'Positive acceleration',
    hint: 'v₀ 0 m/s · a +2 m/s² · speeds up right',
    config: singleConfig(
      { initialPosition: -30, initialVelocity: 0, acceleration: 2 },
      { duration: 8 },
    ),
  },
  {
    id: 'negative-acceleration',
    label: 'Negative acceleration',
    hint: 'v₀ +10 m/s · a −2 m/s² · slows, then reverses',
    config: singleConfig(
      { initialPosition: -20, initialVelocity: 10, acceleration: -2 },
      { duration: 8 },
    ),
  },
  {
    id: 'reverse-motion',
    label: 'Reverse motion',
    hint: 'x₀ +30 m · v₀ −6 m/s · a 0 m/s²',
    config: singleConfig(
      { initialPosition: 30, initialVelocity: -6, acceleration: 0 },
      { duration: 10 },
    ),
  },
  {
    id: 'direction-reversal',
    label: 'Direction reversal',
    hint: 'v₀ +10 m/s · a −2.5 m/s² · turns at 4 s',
    config: singleConfig(
      { initialPosition: -20, initialVelocity: 10, acceleration: -2.5 },
      { duration: 10 },
    ),
  },
];

/** Comparison-mode presets: all five required cases plus an acceleration race. */
export const COMPARISON_PRESETS: readonly MotionPreset[] = [
  {
    id: 'same-velocity',
    label: 'Same velocity, different starts',
    hint: 'A starts at −30 m, B at 0 m · both 4 m/s',
    config: compareConfig(
      { initialPosition: -30, initialVelocity: 4, acceleration: 0 },
      { initialPosition: 0, initialVelocity: 4, acceleration: 0 },
      { duration: 10 },
    ),
  },
  {
    id: 'same-start',
    label: 'Different velocities, same start',
    hint: 'Both at −20 m · A 2 m/s, B 6 m/s',
    config: compareConfig(
      { initialPosition: -20, initialVelocity: 2, acceleration: 0 },
      { initialPosition: -20, initialVelocity: 6, acceleration: 0 },
      { duration: 10 },
    ),
  },
  {
    id: 'stationary-moving',
    label: 'Stationary and moving',
    hint: 'A rests at 0 m · B starts at −40 m at 8 m/s',
    config: compareConfig(
      { initialPosition: 0, initialVelocity: 0, acceleration: 0 },
      { initialPosition: -40, initialVelocity: 8, acceleration: 0 },
      { duration: 10 },
    ),
  },
  {
    id: 'toward-each-other',
    label: 'Moving toward each other',
    hint: 'A at −30 m goes +6 m/s · B at +30 m goes −6 m/s',
    config: compareConfig(
      { initialPosition: -30, initialVelocity: 6, acceleration: 0 },
      { initialPosition: 30, initialVelocity: -6, acceleration: 0 },
      { duration: 10 },
    ),
  },
  {
    id: 'same-direction',
    label: 'Same direction, catch-up',
    hint: 'A −30 m at 8 m/s · B 0 m at 4 m/s',
    config: compareConfig(
      { initialPosition: -30, initialVelocity: 8, acceleration: 0 },
      { initialPosition: 0, initialVelocity: 4, acceleration: 0 },
      { duration: 10 },
    ),
  },
  {
    id: 'acceleration-race',
    label: 'Acceleration race to 20 m',
    hint: 'A 6 m/s, 1.2 m/s² · B 3 m/s, 2 m/s²',
    config: compareConfig(
      { initialPosition: -30, initialVelocity: 6, acceleration: 1.2 },
      { initialPosition: -30, initialVelocity: 3, acceleration: 2 },
      { duration: 8, destination: 20 },
    ),
  },
];
