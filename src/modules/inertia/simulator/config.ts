import type { ForceDirection, InertiaParams } from '../../../physics/inertia';

export const SIM_SPEEDS = [0.25, 0.5, 1, 2] as const;
export type SimSpeed = (typeof SIM_SPEEDS)[number];

export interface InertiaSimConfig {
  /** Mass of cart A in kilograms. */
  massA: number;
  /** Mass of cart B in kilograms (comparison mode only). */
  massB: number;
  /** Magnitude of the applied force in newtons. */
  appliedForce: number;
  /** Direction of the applied force. */
  direction: ForceDirection;
  /** Coefficient of friction μ, dimensionless. */
  friction: number;
  /** Initial speed to the right in m/s. */
  initialVelocity: number;
  comparison: boolean;
}

export const DEFAULT_CONFIG: InertiaSimConfig = {
  massA: 2,
  massB: 8,
  appliedForce: 12,
  direction: 'right',
  friction: 0.1,
  initialVelocity: 0,
  comparison: false,
};

export type CartId = 'A' | 'B';

export interface CartMeta {
  id: CartId;
  label: string;
  color: string;
}

export const CARTS: readonly CartMeta[] = [
  { id: 'A', label: 'Cart A', color: '#3fe0cf' },
  { id: 'B', label: 'Cart B', color: '#7aa7ff' },
];

export function activeCarts(config: InertiaSimConfig): readonly CartMeta[] {
  return config.comparison ? CARTS : CARTS.slice(0, 1);
}

export function massFor(config: InertiaSimConfig, id: CartId): number {
  return id === 'A' ? config.massA : config.massB;
}

/** Signed applied force: positive points right. */
export function signedForce(config: InertiaSimConfig): number {
  return config.direction === 'right' ? config.appliedForce : -config.appliedForce;
}

/** Physics parameters for one cart. */
export function paramsFor(config: InertiaSimConfig, mass: number): InertiaParams {
  return {
    mass,
    appliedForce: signedForce(config),
    friction: config.friction,
  };
}

export interface Scenario {
  id: string;
  label: string;
  hint: string;
  config: InertiaSimConfig;
}

/** The five situations the lab is built to demonstrate. */
export const SCENARIOS: readonly Scenario[] = [
  {
    id: 'rest',
    label: 'At rest',
    hint: 'No push, no motion',
    config: {
      ...DEFAULT_CONFIG,
      appliedForce: 0,
      friction: 0.2,
      initialVelocity: 0,
      comparison: false,
    },
  },
  {
    id: 'cruise',
    label: 'Constant velocity',
    hint: 'No push, no friction',
    config: {
      ...DEFAULT_CONFIG,
      appliedForce: 0,
      friction: 0,
      initialVelocity: 6,
      comparison: false,
    },
  },
  {
    id: 'push',
    label: 'Applied force',
    hint: '12 N push, light friction',
    config: {
      ...DEFAULT_CONFIG,
      appliedForce: 12,
      friction: 0.1,
      initialVelocity: 0,
      comparison: false,
    },
  },
  {
    id: 'masses',
    label: 'Compare masses',
    hint: 'Same force, 2 kg vs 8 kg',
    config: {
      ...DEFAULT_CONFIG,
      appliedForce: 12,
      friction: 0,
      initialVelocity: 0,
      comparison: true,
      massA: 2,
      massB: 8,
    },
  },
  {
    id: 'friction',
    label: 'Friction stop',
    hint: '8 m/s, μ = 0.30',
    config: {
      ...DEFAULT_CONFIG,
      appliedForce: 0,
      friction: 0.3,
      initialVelocity: 8,
      comparison: false,
    },
  },
];
