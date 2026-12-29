import { GRAVITY_PRESETS, STANDARD_GRAVITY } from '../../../physics/gravity';
import { PROJECTILE_DRAG_DEFAULT, type ProjectileConditions } from '../../../physics/projectile';

export const SIM_SPEEDS = [0.25, 0.5, 1, 2] as const;
export type SimSpeed = (typeof SIM_SPEEDS)[number];

export interface LaunchConfig {
  /** Launch speed v0 in m/s. */
  speed: number;
  /** Launch angle θ above the horizontal, in degrees (0–90). */
  angle: number;
  /** Launch height h0 above the ground, in metres. */
  height: number;
  /** Gravitational acceleration g in m/s². */
  gravity: number;
  /** Air resistance switch for this launch. */
  airResistance: boolean;
  /** Quadratic drag coefficient k in 1/m (used when air resistance is on). */
  drag: number;
}

export interface ProjectileSimConfig {
  comparison: boolean;
  a: LaunchConfig;
  b: LaunchConfig;
}

export type LaunchId = 'A' | 'B';

export interface LaunchMeta {
  id: LaunchId;
  label: string;
  color: string;
}

export const LAUNCHES: readonly LaunchMeta[] = [
  { id: 'A', label: 'Launch A', color: '#b58cff' },
  { id: 'B', label: 'Launch B', color: '#5b9dff' },
];

export const DEFAULT_LAUNCH: LaunchConfig = {
  speed: 20,
  angle: 45,
  height: 0,
  gravity: STANDARD_GRAVITY,
  airResistance: false,
  drag: PROJECTILE_DRAG_DEFAULT,
};

export const DEFAULT_CONFIG: ProjectileSimConfig = {
  comparison: false,
  a: DEFAULT_LAUNCH,
  b: { ...DEFAULT_LAUNCH, angle: 60 },
};

/** Colours for the optional vector overlays, shared by canvas, legend and chips. */
export const VECTOR_COLORS = {
  vx: '#3fe0cf',
  vy: '#f2b45f',
  velocity: '#eef5ff',
  gravity: '#ff7d7d',
} as const;

export interface ViewOptions {
  vx: boolean;
  vy: boolean;
  resultant: boolean;
  gravity: boolean;
  trail: boolean;
  grid: boolean;
  apex: boolean;
}

export const DEFAULT_VIEW: ViewOptions = {
  vx: true,
  vy: true,
  resultant: false,
  gravity: false,
  trail: true,
  grid: true,
  apex: true,
};

export interface ViewToggle {
  key: keyof ViewOptions;
  label: string;
  name: string;
  color: string;
}

export const VIEW_TOGGLES: readonly ViewToggle[] = [
  { key: 'vx', label: 'vx', name: 'Horizontal velocity vector (vx)', color: VECTOR_COLORS.vx },
  { key: 'vy', label: 'vy', name: 'Vertical velocity vector (vy)', color: VECTOR_COLORS.vy },
  { key: 'resultant', label: 'v', name: 'Resultant velocity vector (v)', color: VECTOR_COLORS.velocity },
  { key: 'gravity', label: 'g', name: 'Gravity vector (g)', color: VECTOR_COLORS.gravity },
  { key: 'trail', label: 'Trail', name: 'Trajectory trail', color: '#c4a8ff' },
  { key: 'grid', label: 'Grid', name: 'Coordinate grid', color: '#5b9dff' },
  { key: 'apex', label: 'Apex', name: 'Highest-point marker (Apex)', color: '#6ee7a8' },
];

export function activeLaunches(config: ProjectileSimConfig): readonly LaunchMeta[] {
  return config.comparison ? LAUNCHES : LAUNCHES.slice(0, 1);
}

/** Physics conditions for one launch; drag is inactive unless air resistance is on. */
export function conditionsFor(launch: LaunchConfig): ProjectileConditions {
  return {
    speed: launch.speed,
    angle: launch.angle,
    gravity: launch.gravity,
    height: launch.height,
    airResistance: launch.airResistance,
    drag: launch.airResistance ? launch.drag : 0,
  };
}

export function gravityPresetFor(gravity: number) {
  return GRAVITY_PRESETS.find((preset) => Math.abs(preset.gravity - gravity) < 0.005);
}

/** Angle without a trailing ".0" for integer values. */
export function angleText(angle: number): string {
  return Number.isInteger(angle) ? String(angle) : angle.toFixed(1);
}

export interface LaunchPreset {
  id: string;
  label: string;
  hint: string;
  config: ProjectileSimConfig;
}

export function singleConfig(patch: Partial<LaunchConfig>): ProjectileSimConfig {
  return {
    comparison: false,
    a: { ...DEFAULT_LAUNCH, ...patch },
    b: DEFAULT_CONFIG.b,
  };
}

export function compareConfig(
  a: Partial<LaunchConfig>,
  b: Partial<LaunchConfig>,
): ProjectileSimConfig {
  return {
    comparison: true,
    a: { ...DEFAULT_LAUNCH, ...a },
    b: { ...DEFAULT_LAUNCH, ...b },
  };
}

/** Single-launch presets shown in the controls panel. */
export const SINGLE_PRESETS: readonly LaunchPreset[] = [
  {
    id: 'standard',
    label: 'Standard 45°',
    hint: '20 m/s · 45° · Earth',
    config: singleConfig({}),
  },
  {
    id: 'horizontal',
    label: 'Horizontal launch',
    hint: '14 m/s · 0° · 20 m high',
    config: singleConfig({ speed: 14, angle: 0, height: 20 }),
  },
  {
    id: 'vertical',
    label: 'Vertical launch',
    hint: '20 m/s · 90° · straight up',
    config: singleConfig({ angle: 90 }),
  },
  {
    id: 'moon',
    label: 'Lunar launch',
    hint: '20 m/s · 45° · Moon',
    config: singleConfig({ gravity: 1.62 }),
  },
  {
    id: 'air',
    label: 'With air resistance',
    hint: '24 m/s · 40° · drag on',
    config: singleConfig({ speed: 24, angle: 40, airResistance: true, drag: 0.05 }),
  },
  {
    id: 'high',
    label: 'High launch point',
    hint: '15 m/s · 30° · 25 m high',
    config: singleConfig({ speed: 15, angle: 30, height: 25 }),
  },
];

/** Two-launch presets shown when comparison mode is on. */
export const COMPARISON_PRESETS: readonly LaunchPreset[] = [
  {
    id: 'angles',
    label: '30° vs 60°',
    hint: 'Same speed, different angles',
    config: compareConfig({ speed: 20, angle: 30 }, { speed: 20, angle: 60 }),
  },
  {
    id: 'speeds',
    label: '15 vs 25 m/s',
    hint: 'Same 45° angle, different speeds',
    config: compareConfig({ speed: 15, angle: 45 }, { speed: 25, angle: 45 }),
  },
  {
    id: 'gravity',
    label: 'Earth vs Moon',
    hint: 'Same launch, different gravity',
    config: compareConfig(
      { speed: 20, angle: 45, gravity: 9.81 },
      { speed: 20, angle: 45, gravity: 1.62 },
    ),
  },
  {
    id: 'drag',
    label: 'Vacuum vs air',
    hint: '24 m/s · 40° · drag k = 0.05',
    config: compareConfig(
      { speed: 24, angle: 40 },
      { speed: 24, angle: 40, airResistance: true, drag: 0.05 },
    ),
  },
];
