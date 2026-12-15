import { DEFAULT_CONFIG, type InertiaSimConfig } from '../simulator/config';

export interface ExperimentAction {
  label: string;
  config: InertiaSimConfig;
}

export interface InertiaExperiment {
  id: string;
  title: string;
  question: string;
  prediction: {
    prompt: string;
    options: string[];
    correct: number;
  };
  steps: string[];
  observe: string;
  explanation: string;
  actions: ExperimentAction[];
}

export const EXPERIMENTS: readonly InertiaExperiment[] = [
  {
    id: 'mass',
    title: 'Does mass affect inertia?',
    question:
      'Two carts, 2 kg and 8 kg, get the same 12 N push on a frictionless track. Which one gains speed faster?',
    prediction: {
      prompt: 'Make a prediction before you run it.',
      options: ['The 8 kg cart', 'Both gain speed at the same rate', 'The 2 kg cart'],
      correct: 2,
    },
    steps: [
      'Turn on Compare two carts.',
      'Set the applied force to 12 N and friction to μ = 0.00.',
      'Give both carts an initial velocity of 0 m/s.',
      'Set Cart A to 2 kg and Cart B to 8 kg.',
      'Press Play and watch both carts for 2 seconds.',
      'Compare their acceleration readouts.',
    ],
    observe:
      'Both carts feel the same 12 N net force. Cart A accelerates at 6.00 m/s² and Cart B at 1.50 m/s². After 2 s, Cart A moves at 12.00 m/s and Cart B at 3.00 m/s.',
    explanation:
      "Newton's second law says a = ΣF/m. Four times the mass gives one quarter of the acceleration for the same net force. Mass measures inertia: the heavier cart resists a change in motion more strongly. Inertia is a property of the cart, not a force.",
    actions: [
      {
        label: 'Load mass comparison',
        config: {
          ...DEFAULT_CONFIG,
          comparison: true,
          appliedForce: 12,
          friction: 0,
          initialVelocity: 0,
          direction: 'right',
          massA: 2,
          massB: 8,
        },
      },
    ],
  },
  {
    id: 'no-force',
    title: 'Does an object need force to keep moving?',
    question: 'A cart moves at 6 m/s with no push and no friction. What will it do?',
    prediction: {
      prompt: 'Make a prediction before you run it.',
      options: ['Slow down and stop', 'Keep moving at 6 m/s', 'Speed up'],
      correct: 1,
    },
    steps: [
      'Use a single cart and turn comparison off.',
      'Set the applied force to 0 N and friction to μ = 0.00.',
      'Set the initial velocity to 6.0 m/s.',
      'Press Play and let the cart run for 4 seconds.',
      'Watch the velocity readout and the velocity graph.',
    ],
    observe:
      'The velocity stays at 6.00 m/s and the velocity graph is a flat line. The position graph is a straight line. The cart never slows down.',
    explanation:
      "When ΣF = 0, a = ΣF/m = 0, so the velocity does not change. This is Newton's first law: an object continues moving with constant velocity unless a net external force acts on it. In everyday life friction and air resistance are net forces, so a pushed cart does slow down. On this frictionless ideal track there is nothing to slow it.",
    actions: [
      {
        label: 'Load frictionless cruise',
        config: {
          ...DEFAULT_CONFIG,
          appliedForce: 0,
          friction: 0,
          initialVelocity: 6,
          comparison: false,
          direction: 'right',
          massA: 2,
        },
      },
    ],
  },
  {
    id: 'friction',
    title: 'What happens when friction increases?',
    question:
      'Two identical carts start at 8 m/s with no push. One track has μ = 0.05 and the other has μ = 0.30. Which cart travels farther?',
    prediction: {
      prompt: 'Make a prediction before you run it.',
      options: [
        'The cart on the μ = 0.30 track',
        'Both travel the same distance',
        'The cart on the μ = 0.05 track',
      ],
      correct: 2,
    },
    steps: [
      'Use a single 2 kg cart with an applied force of 0 N.',
      'Set the initial velocity to 8.0 m/s.',
      'Load the low-friction setup (μ = 0.05) and run it until the cart stops. Note the position.',
      'Reset, load the high-friction setup (μ = 0.30), and run it until the cart stops.',
      'Compare the stopping positions and the slopes of the velocity graphs.',
    ],
    observe:
      'With μ = 0.05 the cart decelerates at 0.49 m/s² and stops after about 65 m. With μ = 0.30 it decelerates at 2.94 m/s² and stops after about 10.9 m. Higher friction stops the cart sooner.',
    explanation:
      'Kinetic friction has magnitude f = μmg and points opposite to the velocity. With no applied force, a = −μg. The stopping distance is d = v²/(2μg), so more friction means a shorter stopping distance. The velocity graph is steeper for larger μ.',
    actions: [
      {
        label: 'Load μ = 0.05',
        config: {
          ...DEFAULT_CONFIG,
          appliedForce: 0,
          friction: 0.05,
          initialVelocity: 8,
          comparison: false,
          direction: 'right',
          massA: 2,
        },
      },
      {
        label: 'Load μ = 0.30',
        config: {
          ...DEFAULT_CONFIG,
          appliedForce: 0,
          friction: 0.3,
          initialVelocity: 8,
          comparison: false,
          direction: 'right',
          massA: 2,
        },
      },
    ],
  },
  {
    id: 'force',
    title: 'How does force affect acceleration?',
    question:
      'The same 2 kg cart is pushed with 4 N, then with 12 N on a frictionless track. How does the acceleration change?',
    prediction: {
      prompt: 'Make a prediction before you run it.',
      options: ['It stays the same', 'It becomes three times as large', 'It becomes nine times as large'],
      correct: 1,
    },
    steps: [
      'Set friction to μ = 0.00 and the initial velocity to 0 m/s.',
      'Set the cart mass to 2 kg.',
      'Load the 4 N setup, press Play for 1 second, and read the acceleration.',
      'Reset, load the 12 N setup, and run for 1 second.',
      'Compare the two acceleration readouts and the velocity graphs.',
    ],
    observe:
      'With 4 N the acceleration is 2.00 m/s². With 12 N it is 6.00 m/s². Three times the net force gives three times the acceleration.',
    explanation:
      'For a fixed mass, a = ΣF/m is linear in the net force. Doubling the force doubles the acceleration; tripling the force triples it. Mass sets the slope of that relationship: a heavier cart needs more force for the same acceleration.',
    actions: [
      {
        label: 'Load 4 N setup',
        config: {
          ...DEFAULT_CONFIG,
          appliedForce: 4,
          friction: 0,
          initialVelocity: 0,
          comparison: false,
          direction: 'right',
          massA: 2,
        },
      },
      {
        label: 'Load 12 N setup',
        config: {
          ...DEFAULT_CONFIG,
          appliedForce: 12,
          friction: 0,
          initialVelocity: 0,
          comparison: false,
          direction: 'right',
          massA: 2,
        },
      },
    ],
  },
];
