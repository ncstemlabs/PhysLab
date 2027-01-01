import {
  APPLIED_FORCE_MAX,
  FRICTION_SURFACES,
  FRICTION_GRAVITY,
  clampAppliedForce,
  clampFrictionMass,
  clampInclineAngle,
  normalizeFrictionCoefficients,
  surfaceFor,
  type SurfaceId,
  type SurfaceMaterial,
} from '../../../physics/friction';

export const SIM_SPEEDS = [0.25, 0.5, 1, 2] as const;
export type SimSpeed = (typeof SIM_SPEEDS)[number];
/** Simulated time advanced by the Step button, in seconds. */
export const STEP_SIZE = 0.05;

/** Real-time rate at which the force ramp raises the applied force, in N/s. */
export const FORCE_RAMP_RATE = 35;
/** Extra force the ramp adds past the static limit before it stops, in N. */
export const FORCE_RAMP_OVERSHOOT = 20;

export type FrictionMode = 'horizontal' | 'incline';

export interface FrictionSimConfig {
  mode: FrictionMode;
  mass: number;
  /** Signed applied horizontal force in N; positive pushes right. */
  appliedForce: number;
  /** Incline angle above the horizontal, in degrees. */
  angleDeg: number;
  /** Surface preset used for the visual surface and as the coefficient base. */
  surface: SurfaceId;
  muS: number;
  muK: number;
}

export interface SurfaceLook {
  /** Main identifying colour for the surface line and swatch. */
  color: string;
  base: string;
  deep: string;
  highlight: string;
}

export const SURFACE_LOOK: Record<SurfaceId, SurfaceLook> = {
  ice: {
    color: '#a6e7ff',
    base: '#173a4d',
    deep: '#0a202d',
    highlight: '#e2f8ff',
  },
  wood: {
    color: '#d2a373',
    base: '#3b2a1c',
    deep: '#1d140d',
    highlight: '#f0cb9f',
  },
  concrete: {
    color: '#b2bac4',
    base: '#30363d',
    deep: '#171b20',
    highlight: '#e1e6ec',
  },
  rubber: {
    color: '#9eacbb',
    base: '#242b35',
    deep: '#10151b',
    highlight: '#d6e0eb',
  },
  steel: {
    color: '#c0cfdf',
    base: '#263241',
    deep: '#111a23',
    highlight: '#f1f7ff',
  },
};

export const DEFAULT_CONFIG: FrictionSimConfig = {
  mode: 'horizontal',
  mass: 10,
  appliedForce: 60,
  angleDeg: 20,
  surface: 'wood',
  muS: 0.5,
  muK: 0.3,
};

/** Build a complete configuration from partial overrides, clamped to valid SI ranges. */
export function frictionConfig(overrides: Partial<FrictionSimConfig> = {}): FrictionSimConfig {
  const surface = overrides.surface ?? DEFAULT_CONFIG.surface;
  const preset = surfaceFor(surface);
  const coefficients = normalizeFrictionCoefficients(
    overrides.muS ?? preset.muS,
    overrides.muK ?? preset.muK,
  );
  return {
    mode: overrides.mode ?? DEFAULT_CONFIG.mode,
    mass: clampFrictionMass(overrides.mass ?? DEFAULT_CONFIG.mass),
    appliedForce: clampAppliedForce(overrides.appliedForce ?? DEFAULT_CONFIG.appliedForce),
    angleDeg: clampInclineAngle(overrides.angleDeg ?? DEFAULT_CONFIG.angleDeg),
    surface,
    muS: coefficients.muS,
    muK: coefficients.muK,
  };
}

/** The surface preset whose coefficients match the current values, if any. */
export function activeSurfacePreset(config: FrictionSimConfig): SurfaceMaterial | undefined {
  return FRICTION_SURFACES.find(
    (surface) =>
      Math.abs(surface.muS - config.muS) < 1e-9 && Math.abs(surface.muK - config.muK) < 1e-9,
  );
}

export interface FrictionPreset {
  id: string;
  label: string;
  hint: string;
  config: FrictionSimConfig;
}

/** Quick horizontal setups: static holds, the limit, sliding right and sliding left. */
export const HORIZONTAL_PRESETS: readonly FrictionPreset[] = [
  {
    id: 'static-hold',
    label: 'Static hold',
    hint: '10 kg on wood · 35 N · static friction holds',
    config: frictionConfig({ mode: 'horizontal', appliedForce: 35 }),
  },
  {
    id: 'near-limit',
    label: 'Near the limit',
    hint: '10 kg on wood · 49 N · just below 49.05 N',
    config: frictionConfig({ mode: 'horizontal', appliedForce: 49 }),
  },
  {
    id: 'start-sliding',
    label: 'Start sliding',
    hint: '10 kg on wood · 60 N · kinetic friction acts',
    config: frictionConfig({ mode: 'horizontal', appliedForce: 60 }),
  },
  {
    id: 'push-left',
    label: 'Push left',
    hint: '10 kg on wood · −60 N · slides to the left',
    config: frictionConfig({ mode: 'horizontal', appliedForce: -60 }),
  },
];

/** Quick inclined-plane setups around the critical angle for wood (26.57°). */
export const INCLINE_PRESETS: readonly FrictionPreset[] = [
  {
    id: 'incline-hold',
    label: 'Hold at 20°',
    hint: 'Wood · 20° · well below the critical angle',
    config: frictionConfig({ mode: 'incline', angleDeg: 20 }),
  },
  {
    id: 'incline-near-critical',
    label: 'Near critical',
    hint: 'Wood · 26.5° · still held by static friction',
    config: frictionConfig({ mode: 'incline', angleDeg: 26.5 }),
  },
  {
    id: 'incline-slide',
    label: 'Past critical',
    hint: 'Wood · 27° · starts sliding down',
    config: frictionConfig({ mode: 'incline', angleDeg: 27 }),
  },
  {
    id: 'incline-steep',
    label: 'Steep 45°',
    hint: 'Wood · 45° · slides down fast',
    config: frictionConfig({ mode: 'incline', angleDeg: 45 }),
  },
];

/** Applied force that a ramp should reach: just past the static limit, up to +200 N. */
export function forceRampTarget(mass: number, muS: number): number {
  return Math.min(
    APPLIED_FORCE_MAX,
    muS * clampFrictionMass(mass) * FRICTION_GRAVITY + FORCE_RAMP_OVERSHOOT,
  );
}
