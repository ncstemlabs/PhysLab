import {
  GRAVITY_PRESETS,
  STANDARD_GRAVITY,
  type FallConditions,
} from '../../../physics/gravity';

export type ObjectShape = 'circle' | 'square' | 'diamond';

export const OBJECT_SHAPES: readonly { id: ObjectShape; label: string }[] = [
  { id: 'circle', label: 'Sphere' },
  { id: 'square', label: 'Cube' },
  { id: 'diamond', label: 'Prism' },
];

export const SIM_SPEEDS = [0.25, 0.5, 1, 2] as const;
export type SimSpeed = (typeof SIM_SPEEDS)[number];

export interface BodyConfig {
  /** Mass in kilograms. */
  mass: number;
  /** Release height above ground in metres. */
  height: number;
}

export interface GravitySimConfig {
  /** Gravitational acceleration in m/s². */
  gravity: number;
  /** Initial downward velocity in m/s. */
  initialVelocity: number;
  shape: ObjectShape;
  comparison: boolean;
  bodyA: BodyConfig;
  bodyB: BodyConfig;
}

export const DEFAULT_CONFIG: GravitySimConfig = {
  gravity: STANDARD_GRAVITY,
  initialVelocity: 0,
  shape: 'circle',
  comparison: false,
  bodyA: { mass: 1, height: 10 },
  bodyB: { mass: 10, height: 10 },
};

export interface BodyMeta {
  id: 'A' | 'B';
  label: string;
  /** Canvas/CSS colour for this body. */
  color: string;
}

export const BODIES: readonly BodyMeta[] = [
  { id: 'A', label: 'Object A', color: '#35e0d0' },
  { id: 'B', label: 'Object B', color: '#6b9dff' },
];

export function presetForGravity(gravity: number) {
  return GRAVITY_PRESETS.find((preset) => Math.abs(preset.gravity - gravity) < 0.005);
}

/** Names of the bodies in use for the current mode. */
export function activeBodies(config: GravitySimConfig): readonly BodyMeta[] {
  return config.comparison ? BODIES : BODIES.slice(0, 1);
}

/** Initial conditions for a body under the shared environment settings. */
export function conditionsFor(config: GravitySimConfig, body: BodyConfig): FallConditions {
  return {
    startHeight: body.height,
    gravity: config.gravity,
    initialVelocity: config.initialVelocity,
  };
}
