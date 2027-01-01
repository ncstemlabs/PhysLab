/** Vector layers for the friction force diagram. */

export type ForceLayer =
  | 'applied'
  | 'friction'
  | 'normal'
  | 'gravity'
  | 'net'
  | 'parallel'
  | 'perpendicular'
  | 'velocity'
  | 'acceleration';

export type ForceVisibility = Record<ForceLayer, boolean>;

export const VECTOR_COLORS: Record<ForceLayer, string> = {
  applied: '#f2b45f',
  friction: '#ff7d7d',
  normal: '#6ee7a8',
  gravity: '#b58cff',
  net: '#3fe0cf',
  parallel: '#f2b45f',
  perpendicular: '#7aa7ff',
  velocity: '#e9eff8',
  acceleration: '#4cc9f0',
};

export const VECTOR_LABELS: Record<ForceLayer, string> = {
  applied: 'Applied force',
  friction: 'Friction',
  normal: 'Normal force',
  gravity: 'Gravity',
  net: 'Net force',
  parallel: 'Parallel component',
  perpendicular: 'Perpendicular component',
  velocity: 'Velocity',
  acceleration: 'Acceleration',
};

export const DEFAULT_FORCE_VISIBILITY: ForceVisibility = {
  applied: true,
  friction: true,
  normal: true,
  gravity: true,
  net: true,
  parallel: true,
  perpendicular: true,
  velocity: true,
  acceleration: true,
};

export const HORIZONTAL_LAYERS: readonly ForceLayer[] = [
  'applied',
  'friction',
  'normal',
  'gravity',
  'net',
  'velocity',
  'acceleration',
];

export const INCLINE_LAYERS: readonly ForceLayer[] = [
  'gravity',
  'normal',
  'friction',
  'parallel',
  'perpendicular',
  'net',
  'velocity',
  'acceleration',
];

export function layersForMode(mode: 'horizontal' | 'incline'): readonly ForceLayer[] {
  return mode === 'incline' ? INCLINE_LAYERS : HORIZONTAL_LAYERS;
}
