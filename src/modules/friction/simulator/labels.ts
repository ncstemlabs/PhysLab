import type { FrictionDynamics } from '../../../physics/friction';

export interface DirectionInfo {
  /** Unicode arrow that shows the direction in text. */
  arrow: string;
  /** Short words for the direction, usable in a sentence. */
  word: string;
}

const DIRECTION_EPSILON = 0.005;

/** Direction of a signed horizontal quantity: right is positive. */
export function horizontalDirection(value: number): DirectionInfo {
  if (Math.abs(value) < DIRECTION_EPSILON) return { arrow: '·', word: 'no horizontal component' };
  return value > 0 ? { arrow: '→', word: 'to the right' } : { arrow: '←', word: 'to the left' };
}

/** Direction of a signed along-slope quantity: positive is up the slope. */
export function slopeDirection(value: number): DirectionInfo {
  if (Math.abs(value) < DIRECTION_EPSILON) return { arrow: '·', word: 'no along-slope component' };
  return value > 0
    ? { arrow: '↗', word: 'up the slope' }
    : { arrow: '↙', word: 'down the slope' };
}

export type MotionTone =
  | 'static'
  | 'starting'
  | 'accelerating'
  | 'decelerating'
  | 'constant-velocity';

/** Short label for the present motion. */
export function motionLabel(dynamics: FrictionDynamics): string {
  if (dynamics.motion === 'rest') {
    return dynamics.mode === 'incline' ? 'Held on the slope' : 'Held by static friction';
  }
  if (dynamics.motion === 'starting') {
    if (dynamics.mode === 'incline') return 'Starts sliding down';
    return dynamics.direction > 0 ? 'Starts sliding right' : 'Starts sliding left';
  }
  if (dynamics.mode === 'incline') {
    return dynamics.direction > 0 ? 'Sliding up the slope' : 'Sliding down the slope';
  }
  return dynamics.direction > 0 ? 'Sliding right' : 'Sliding left';
}

/** Tone used by the motion pill colour. */
export function motionTone(dynamics: FrictionDynamics): MotionTone {
  if (dynamics.motion === 'rest') return 'static';
  if (dynamics.motion === 'starting') return 'starting';
  if (Math.abs(dynamics.acceleration) < 0.005) return 'constant-velocity';
  return dynamics.acceleration * dynamics.velocity > 0 ? 'accelerating' : 'decelerating';
}

export function motionToneClass(dynamics: FrictionDynamics): string {
  return `motion-pill motion-pill--${motionTone(dynamics)}`;
}

/** True when the block is sliding at a visible speed. */
export function isSliding(dynamics: FrictionDynamics): boolean {
  return dynamics.motion === 'sliding';
}

/** Signed friction force as a sentence fragment, for screen readers. */
export function frictionDescription(dynamics: FrictionDynamics): string {
  const type = dynamics.regime === 'static' ? 'Static friction' : 'Kinetic friction';
  const value = Math.abs(dynamics.friction);
  if (value < DIRECTION_EPSILON) return `${type} is zero.`;
  if (dynamics.mode === 'incline') {
    const dir = slopeDirection(dynamics.friction);
    return `${type} is ${dir.word}, ${value.toFixed(2)} newtons.`;
  }
  const dir = horizontalDirection(dynamics.friction);
  return `${type} is ${dir.word}, ${value.toFixed(2)} newtons.`;
}
