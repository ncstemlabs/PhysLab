import { fallTime } from '../../../physics/gravity';
import {
  DEFAULT_CONFIG,
  conditionsFor,
  type BodyConfig,
  type GravitySimConfig,
} from '../simulator/config';

export interface ExperimentAction {
  label: string;
  config: GravitySimConfig;
}

export interface GuidedExperiment {
  id: string;
  title: string;
  question: string;
  steps: string[];
  observe: string;
  explanation: string;
  actions: ExperimentAction[];
}

export const EXPERIMENTS: readonly GuidedExperiment[] = [
  {
    id: 'mass',
    title: 'Does mass affect falling time?',
    question: 'Two objects, one twenty times heavier. Which one reaches the ground first?',
    steps: [
      'Select the Earth preset (g = 9.81 m/s²).',
      'Set both objects to the same drop height of 10 m.',
      'Give Object A 1 kg and Object B 20 kg.',
      'Start the simulation and watch both markers fall together.',
      'Compare their ground times and velocity readouts.',
    ],
    observe:
      'Both objects reach the ground at the same instant and their velocity readings stay equal at every moment.',
    explanation:
      'Gravity pulls the heavier object with twenty times the force, but that object also has twenty times the inertia. Acceleration is force divided by mass: a = F/m = mg/m = g. The mass cancels exactly, so ideal free fall does not depend on mass. In real air, drag adds a second force, and a light object with a large area can fall slower.',
    actions: [
      {
        label: 'Load comparison',
        config: {
          ...DEFAULT_CONFIG,
          comparison: true,
          gravity: 9.81,
          bodyA: { mass: 1, height: 10 },
          bodyB: { mass: 20, height: 10 },
        },
      },
    ],
  },
  {
    id: 'gravity',
    title: 'How does gravity change falling time?',
    question: 'The same drop, two different gravity fields. How much longer is the Moon fall?',
    steps: [
      'Fix the drop height at 10 m.',
      'Run the fall with Earth gravity (9.81 m/s²).',
      'Note the ground time and impact speed.',
      'Repeat with Moon gravity (1.62 m/s²).',
      'Compare the two runs.',
    ],
    observe:
      'The Moon fall lasts about 2.5 times as long and the object lands at a lower speed.',
    explanation:
      'From s = ½gt², the ground time is t = √(2s/g). Weaker gravity gives a longer fall. The Earth-to-Moon ratio is √(9.81 / 1.62) ≈ 2.46.',
    actions: [
      {
        label: 'Load Earth run',
        config: { ...DEFAULT_CONFIG, gravity: 9.81, bodyA: { mass: 2, height: 10 } },
      },
      {
        label: 'Load Moon run',
        config: { ...DEFAULT_CONFIG, gravity: 1.62, bodyA: { mass: 2, height: 10 } },
      },
    ],
  },
  {
    id: 'height',
    title: 'How does drop height affect falling time?',
    question: 'Ten times the height. Is the fall ten times as long?',
    steps: [
      'Keep gravity at 9.81 m/s².',
      'Start with a drop height of 2 m and run the fall.',
      'Record the ground time.',
      'Raise the drop height to 20 m and run again.',
      'Compare the times and the impact speeds.',
    ],
    observe:
      'Ten times the height gives about 3.16 times the fall time, because the object keeps speeding up.',
    explanation:
      'Rearranging s = ½gt² gives t = √(2s/g), so fall time grows with the square root of the height. Doubling the height multiplies the time by √2 ≈ 1.41, not by 2.',
    actions: [
      {
        label: 'Load 2 m drop',
        config: { ...DEFAULT_CONFIG, gravity: 9.81, bodyA: { mass: 2, height: 2 } },
      },
      {
        label: 'Load 20 m drop',
        config: { ...DEFAULT_CONFIG, gravity: 9.81, bodyA: { mass: 2, height: 20 } },
      },
    ],
  },
];

/** Analytic ground times for the objects in a configuration. */
export function predictedTimes(config: GravitySimConfig): { label: string; time: number }[] {
  const entries: [string, BodyConfig][] = config.comparison
    ? [
        ['Object A', config.bodyA],
        ['Object B', config.bodyB],
      ]
    : [['Object A', config.bodyA]];

  return entries.map(([label, body]) => ({
    label,
    time: fallTime(conditionsFor(config, body)),
  }));
}
