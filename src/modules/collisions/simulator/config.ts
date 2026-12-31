import {
  COLLISION_INELASTIC_DEFAULT,
  restitutionFor,
  type CollisionKind,
  type CollisionParams,
} from '../../../physics/collisions';

export const SIM_SPEEDS = [0.25, 0.5, 1, 2] as const;
export type SimSpeed = (typeof SIM_SPEEDS)[number];
/** Simulated time advanced by the Step button, in seconds. */
export const STEP_SIZE = 0.05;

export type ObjectShape = 'circle' | 'square' | 'sphere';
export type ObjectId = 'A' | 'B';

export interface CollisionObjectConfig {
  /** Mass in kilograms. */
  mass: number;
  /** Signed initial velocity in m/s; positive points right. */
  velocity: number;
  /** Initial centre position on the track in metres. */
  position: number;
  shape: ObjectShape;
  color: string;
}

export interface CollisionSimConfig {
  a: CollisionObjectConfig;
  b: CollisionObjectConfig;
  kind: CollisionKind;
  /** Coefficient of restitution kept for the inelastic type (0 < e < 1). */
  restitution: number;
}

export interface ColorOption {
  value: string;
  name: string;
}

export const OBJECT_COLORS: readonly ColorOption[] = [
  { value: '#3fe0cf', name: 'Cyan' },
  { value: '#7aa7ff', name: 'Blue' },
  { value: '#b58cff', name: 'Purple' },
  { value: '#f2b45f', name: 'Amber' },
  { value: '#ff8b9e', name: 'Pink' },
  { value: '#6ee7a8', name: 'Green' },
];

export const OBJECT_SHAPES: readonly { value: ObjectShape; label: string; hint: string }[] = [
  { value: 'circle', label: 'Circle', hint: 'A flat circular disc' },
  { value: 'square', label: 'Square', hint: 'A flat square block' },
  { value: 'sphere', label: 'Sphere', hint: 'A shaded 2D sphere' },
];

export const OBJECT_SHAPE_LABEL: Record<ObjectShape, string> = {
  circle: 'Circle',
  square: 'Square',
  sphere: 'Sphere',
};

export interface CollisionKindMeta {
  value: CollisionKind;
  /** Short label for the segmented control. */
  button: string;
  /** Full name shown in the explanation box. */
  name: string;
  /** Restitution label such as "e = 1" or "0 < e < 1". */
  eLabel: string;
  /** Concise explanation of the collision type. */
  summary: string;
}

export const COLLISION_KINDS: readonly CollisionKindMeta[] = [
  {
    value: 'elastic',
    button: 'Elastic',
    name: 'Elastic collision',
    eLabel: 'e = 1',
    summary:
      'Momentum and kinetic energy are both conserved. The objects bounce apart with no kinetic energy lost.',
  },
  {
    value: 'inelastic',
    button: 'Inelastic',
    name: 'Inelastic collision',
    eLabel: '0 < e < 1',
    summary:
      'Momentum is conserved, but some kinetic energy becomes heat, sound or deformation. The objects separate with e below 1.',
  },
  {
    value: 'perfectly-inelastic',
    button: 'Sticks',
    name: 'Perfectly inelastic collision',
    eLabel: 'e = 0',
    summary:
      'The objects stick together and share one final velocity. Momentum is conserved; kinetic energy drops the most.',
  },
];

export const DEFAULT_CONFIG: CollisionSimConfig = {
  a: { mass: 2, velocity: 6, position: -4, shape: 'circle', color: '#3fe0cf' },
  b: { mass: 2, velocity: 0, position: 4, shape: 'square', color: '#b58cff' },
  kind: 'elastic',
  restitution: COLLISION_INELASTIC_DEFAULT,
};

/** Effective coefficient of restitution for the current collision type. */
export function effectiveRestitution(config: CollisionSimConfig): number {
  return restitutionFor(config.kind, config.restitution);
}

/** Physics inputs for the current configuration. */
export function paramsFor(config: CollisionSimConfig): CollisionParams {
  return {
    massA: config.a.mass,
    velocityA: config.a.velocity,
    positionA: config.a.position,
    massB: config.b.mass,
    velocityB: config.b.velocity,
    positionB: config.b.position,
    restitution: effectiveRestitution(config),
  };
}

/** Build a full configuration from partial overrides. */
export function collisionConfig(overrides: {
  a?: Partial<CollisionObjectConfig>;
  b?: Partial<CollisionObjectConfig>;
  kind?: CollisionKind;
  restitution?: number;
}): CollisionSimConfig {
  return {
    a: { ...DEFAULT_CONFIG.a, ...overrides.a },
    b: { ...DEFAULT_CONFIG.b, ...overrides.b },
    kind: overrides.kind ?? DEFAULT_CONFIG.kind,
    restitution: overrides.restitution ?? DEFAULT_CONFIG.restitution,
  };
}

export interface CollisionPreset {
  id: string;
  label: string;
  hint: string;
  config: CollisionSimConfig;
}

/** The five guided collision setups shown at the top of the controls panel. */
export const PRESETS: readonly CollisionPreset[] = [
  {
    id: 'equal-masses',
    label: 'Equal masses',
    hint: '2 kg at 6 m/s hits a 2 kg object at rest · elastic',
    config: collisionConfig({
      a: { mass: 2, velocity: 6, position: -4, shape: 'circle', color: '#3fe0cf' },
      b: { mass: 2, velocity: 0, position: 4, shape: 'square', color: '#b58cff' },
      kind: 'elastic',
    }),
  },
  {
    id: 'heavy-light',
    label: 'Heavy vs light',
    hint: '8 kg at 4 m/s hits a stationary 1 kg object · elastic',
    config: collisionConfig({
      a: { mass: 8, velocity: 4, position: -4.5, shape: 'circle', color: '#3fe0cf' },
      b: { mass: 1, velocity: 0, position: 3.5, shape: 'square', color: '#f2b45f' },
      kind: 'elastic',
    }),
  },
  {
    id: 'head-on',
    label: 'Head-on',
    hint: '3 kg at +5 m/s meets 2 kg at −4 m/s · elastic',
    config: collisionConfig({
      a: { mass: 3, velocity: 5, position: -5, shape: 'circle', color: '#3fe0cf' },
      b: { mass: 2, velocity: -4, position: 5, shape: 'sphere', color: '#b58cff' },
      kind: 'elastic',
    }),
  },
  {
    id: 'perfect-inelastic',
    label: 'Perfectly inelastic',
    hint: '4 kg at 5 m/s and 2 kg at −1 m/s stick together',
    config: collisionConfig({
      a: { mass: 4, velocity: 5, position: -5, shape: 'circle', color: '#3fe0cf' },
      b: { mass: 2, velocity: -1, position: 5, shape: 'square', color: '#ff8b9e' },
      kind: 'perfectly-inelastic',
    }),
  },
  {
    id: 'equal-opposite',
    label: 'Equal and opposite p',
    hint: '2 kg at 6 m/s vs 6 kg at −2 m/s · total p = 0',
    config: collisionConfig({
      a: { mass: 2, velocity: 6, position: -5, shape: 'circle', color: '#3fe0cf' },
      b: { mass: 6, velocity: -2, position: 5, shape: 'sphere', color: '#f2b45f' },
      kind: 'elastic',
    }),
  },
];
