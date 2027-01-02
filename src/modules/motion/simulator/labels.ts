import { signedFixed } from '../../../lib/format';
import type { MeetingAnalysis, MotionPhase } from '../../../physics/motion';

export const PHASE_LABEL: Record<MotionPhase, string> = {
  'at-rest': 'At rest',
  'constant-velocity': 'Constant velocity',
  'speeding-up': 'Speeding up',
  'slowing-down': 'Slowing down',
  'turning-point': 'Momentarily at rest',
};

export interface DirectionInfo {
  arrow: '→' | '←' | '·';
  word: string;
}

/** Arrow and screen-reader word for a signed one-dimensional value. */
export function directionInfo(value: number): DirectionInfo {
  if (Math.abs(value) < 0.005) return { arrow: '·', word: 'stationary' };
  return value > 0
    ? { arrow: '→', word: 'to the right' }
    : { arrow: '←', word: 'to the left' };
}

/** Two-decimal signed value, or an em dash for an undefined average. */
export function signedOrDash(value: number | null, digits = 2): string {
  return value === null ? '—' : signedFixed(value, digits);
}

/** Short meeting summary for preset cards. */
export function meetingSummary(meeting: MeetingAnalysis): string {
  if (meeting.kind === 'never') return 'Never meet during the run';
  if (meeting.kind === 'always') return 'Always together';
  if (meeting.kind === 'once') {
    return `Meet at t = ${meeting.times[0].toFixed(2)} s, x = ${signedFixed(meeting.positions[0], 2)} m`;
  }
  return `Meet at t = ${meeting.times[0].toFixed(2)} s and ${meeting.times[1].toFixed(2)} s`;
}

/** Full-sentence meeting description with position(s). */
export function meetingSentence(meeting: MeetingAnalysis): string {
  if (meeting.kind === 'never') return 'The objects never meet during the run.';
  if (meeting.kind === 'always') return 'Both objects stay together for the whole run.';
  if (meeting.kind === 'once') {
    return `The objects meet at t = ${meeting.times[0].toFixed(2)} s at x = ${signedFixed(meeting.positions[0], 2)} m.`;
  }
  const first = `t = ${meeting.times[0].toFixed(2)} s at x = ${signedFixed(meeting.positions[0], 2)} m`;
  const second = `t = ${meeting.times[1].toFixed(2)} s at x = ${signedFixed(meeting.positions[1], 2)} m`;
  return `The objects meet twice: ${first}, and ${second}.`;
}
