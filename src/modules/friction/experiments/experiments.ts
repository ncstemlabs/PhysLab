import { frictionConfig, type FrictionSimConfig } from '../simulator/config';

export interface ExperimentAction {
  label: string;
  config: FrictionSimConfig;
}

export interface FrictionResultsTable {
  columns: string[];
  rows: string[];
}

export interface FrictionExperiment {
  id: string;
  title: string;
  question: string;
  independent: string;
  dependent: string;
  controlled: string[];
  steps: string[];
  observe: string;
  explanation: string;
  table: FrictionResultsTable;
  actions: ExperimentAction[];
}

const wood = { surface: 'wood' as const, muS: 0.5, muK: 0.3 };

export const EXPERIMENTS: readonly FrictionExperiment[] = [
  {
    id: 'when-does-it-move',
    title: 'When does an object start moving?',
    question:
      'On a horizontal wooden surface, how large must the applied force be before a 10.0 kg block starts to slide, and what does static friction do below that limit?',
    independent: 'Applied horizontal force on the 10.0 kg block: 40.0 N, 49.0 N and 49.5 N.',
    dependent: 'Friction force, net force and whether the block begins to slide.',
    controlled: [
      'Mass 10.0 kg',
      'Wood surface: μs = 0.50 and μk = 0.30',
      'Horizontal surface, no slope',
      'Block starts at rest for each trial',
    ],
    steps: [
      'Load the 40.0 N trial. The run starts, but the push is below the static limit. Read the friction force and net force: the block stays at rest.',
      'Load the 49.0 N trial and read the same values. The block still stays at rest because 49.0 N is below 49.05 N.',
      'Press Play, then drag Applied force slowly above 49.0 N (or use Run force ramp). Watch the friction type switch from Static to Kinetic when the push passes 49.05 N.',
      'Load the 49.5 N trial. Read the kinetic friction, net force and acceleration once the block is sliding.',
      'Record each trial in the table. The force at which sliding begins is fs(max) = μs·N = 49.05 N.',
    ],
    observe:
      'At 40.0 N: normal force 98.10 N, static friction 40.00 N, net force 0.00 N, no sliding. At 49.0 N: static friction 49.00 N, net force 0.00 N, no sliding. The block starts to slide as soon as the push passes 49.05 N = μs·N. With 0.5 N slider steps it first slides at 49.5 N: kinetic friction drops to 29.43 N, net force is 49.50 − 29.43 = 20.07 N and acceleration is 2.01 m/s².',
    explanation:
      'Static friction is adjustable. It matches the applied force up to its maximum, fs(max) = μs·N = 0.50 × 98.10 = 49.05 N, so the net force stays zero and the block remains at rest. Once the push exceeds that limit, the contact begins to slide and kinetic friction takes over: fk = μk·N = 0.30 × 98.10 = 29.43 N. Kinetic friction is lower than the old static maximum, so the net force jumps to 49.50 − 29.43 = 20.07 N and the block accelerates at F_net / m = 20.07 / 10.0 = 2.01 m/s². The change from static to kinetic friction is a sudden drop.',
    table: {
      columns: ['Applied force (N)', 'Friction force (N)', 'Net force (N)', 'Slides? (Yes/No)'],
      rows: ['Below limit (40.0 N)', 'Just below limit (49.0 N)', 'Above limit (49.5 N)'],
    },
    actions: [
      {
        label: 'Load 40.0 N trial',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 40, ...wood }),
      },
      {
        label: 'Load 49.0 N trial',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 49, ...wood }),
      },
      {
        label: 'Load 49.5 N trial',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 49.5, ...wood }),
      },
    ],
  },
  {
    id: 'mass-effect',
    title: 'Does mass affect friction?',
    question:
      'With the same wooden surface and the same 80.0 N push, how do normal force, maximum static friction and acceleration change when the block is 5.0 kg, 10.0 kg and 20.0 kg?',
    independent: 'Mass of the block: 5.0 kg, 10.0 kg and 20.0 kg.',
    dependent: 'Normal force, maximum static friction, acceleration and whether the block moves.',
    controlled: [
      'Wood surface: μs = 0.50 and μk = 0.30',
      'Applied force 80.0 N to the right',
      'Horizontal surface',
      'Block starts at rest in each run',
    ],
    steps: [
      'Load the 5.0 kg setup. The block slides; read normal force, static friction limit, friction type and acceleration.',
      'Record those values in the 5.0 kg row.',
      'Load the 10.0 kg setup and record the same readings.',
      'Load the 20.0 kg setup and record the same readings. Watch whether the block moves.',
      'Compare how normal force, maximum static friction and acceleration change as mass grows.',
    ],
    observe:
      '5.0 kg: N = 49.05 N, fs(max) = 24.53 N, so the 80.0 N push makes it slide; kinetic friction is 14.71 N and acceleration is 13.06 m/s². 10.0 kg: N = 98.10 N, fs(max) = 49.05 N, so it slides; kinetic friction is 29.43 N and acceleration is 5.06 m/s². 20.0 kg: N = 196.20 N, fs(max) = 98.10 N; the 80.0 N push is below the limit, so it stays at rest with static friction 80.00 N and acceleration 0.00 m/s².',
    explanation:
      'N = mg and fs(max) = μs·N are both proportional to mass, so doubling the mass doubles the normal force and the static limit. Kinetic friction fk = μk·N grows with mass too, but a fixed push does not. With a = (F − fk)/m, the larger mass in the denominator lowers the acceleration: 13.06 m/s² at 5.0 kg and 5.06 m/s² at 10.0 kg. At 20.0 kg the static limit (98.10 N) is above 80.0 N, so static friction simply matches the push at 80.00 N and the block never starts. Mass changes both the friction and the inertia, and here the friction limit grows faster than the fixed push.',
    table: {
      columns: ['Normal force (N)', 'Max static friction (N)', 'Acceleration (m/s²)', 'Moves? (Yes/No)'],
      rows: ['5.0 kg', '10.0 kg', '20.0 kg'],
    },
    actions: [
      {
        label: 'Load 5.0 kg block',
        config: frictionConfig({ mode: 'horizontal', mass: 5, appliedForce: 80, ...wood }),
      },
      {
        label: 'Load 10.0 kg block',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 80, ...wood }),
      },
      {
        label: 'Load 20.0 kg block',
        config: frictionConfig({ mode: 'horizontal', mass: 20, appliedForce: 80, ...wood }),
      },
    ],
  },
  {
    id: 'surface-comparison',
    title: 'Do all surfaces create the same friction?',
    question:
      'For the same 10.0 kg block and the same 80.0 N push, how does the surface material change the static limit, friction force and whether the block slides?',
    independent: 'Surface material: ice, wood, concrete, rubber and steel.',
    dependent: 'Static and kinetic coefficients, maximum static friction, acceleration and motion.',
    controlled: [
      'Mass 10.0 kg',
      'Applied force 80.0 N to the right',
      'Horizontal surface',
      'Block starts at rest',
      'Approximate dry-contact coefficients',
    ],
    steps: [
      'Load the ice setup. The run starts; read μs, μk, fs(max) and acceleration, and note whether the block slides.',
      'Load the wood setup and record the same readings.',
      'Repeat for concrete, rubber and steel.',
      'Record each surface in its row of the table.',
      'Compare the force needed to start sliding (fs(max)) across the five surfaces.',
    ],
    observe:
      'Ice (μs 0.10, μk 0.03): fs(max) = 9.81 N, slides, a = 7.71 m/s². Wood (μs 0.50, μk 0.30): fs(max) = 49.05 N, slides, a = 5.06 m/s². Concrete (μs 0.80, μk 0.65): fs(max) = 78.48 N, slides, a = 1.62 m/s². Rubber (μs 1.00, μk 0.70): fs(max) = 98.10 N, the 80.0 N push is below the limit, so it stays at rest with a = 0.00 m/s². Steel (μs 0.60, μk 0.30): fs(max) = 58.86 N, slides, a = 5.06 m/s². Lower coefficients mean a lower static limit and a larger acceleration under the same push.',
    explanation:
      'Each pair of surfaces has its own coefficients μs and μk. The static limit is fs(max) = μs·mg, so at the same mass and push the surface with the smaller μs gives way first. Ice has the lowest coefficients and accelerates fastest. Wood and steel share μk = 0.30, so once sliding their kinetic friction is the same 29.43 N and they share a = (80.0 − 29.43)/10.0 = 5.06 m/s², even though their static limits differ. Concrete has a high μs just below the 80.0 N push, so it slides slowly. Rubber has a limit of 98.10 N, above the push, so static friction holds. Real friction varies with the exact materials, surface finish, temperature, moisture and wear, so these values are approximate.',
    table: {
      columns: ['μs', 'μk', 'Max static friction (N)', 'Slides at 80 N? (Yes/No)'],
      rows: ['Ice', 'Wood', 'Concrete', 'Rubber', 'Steel'],
    },
    actions: [
      {
        label: 'Load ice',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 80, surface: 'ice' }),
      },
      {
        label: 'Load wood',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 80, surface: 'wood' }),
      },
      {
        label: 'Load concrete',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 80, surface: 'concrete' }),
      },
      {
        label: 'Load rubber',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 80, surface: 'rubber' }),
      },
      {
        label: 'Load steel',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 80, surface: 'steel' }),
      },
    ],
  },
  {
    id: 'static-vs-kinetic',
    title: 'Static vs. kinetic friction',
    question:
      'For the same 10.0 kg wooden block, how does the friction force while it is held compare with the friction force once it is sliding?',
    independent: 'Motion state: at rest just below the limit (49.0 N push) and sliding (60.0 N push).',
    dependent: 'Friction force, net force and acceleration in each state.',
    controlled: [
      'Mass 10.0 kg',
      'Wood surface: μs = 0.50 and μk = 0.30',
      'Normal force 98.10 N',
      'Horizontal surface, block starts at rest',
    ],
    steps: [
      'Load the 49.0 N setup. It is below the static limit, so the block stays at rest.',
      'Read the friction force, net force and acceleration for the static case. Record them.',
      'Load the 60.0 N setup. The push is above the static limit, so the block starts sliding.',
      'Once it is sliding, read the friction force, net force and acceleration. Record them.',
      'Compare the two friction values and check how they relate to μs·N and μk·N.',
    ],
    observe:
      'At rest with a 49.0 N push: static friction is 49.00 N, net force 0.00 N, acceleration 0.00 m/s². The static limit fs(max) is 49.05 N. While sliding under a 60.0 N push: kinetic friction is 29.43 N, net force is 60.00 − 29.43 = 30.57 N, acceleration is 3.06 m/s². The friction force drops from about 49.05 N at the moment of slipping to 29.43 N once motion starts.',
    explanation:
      'Static friction is a response, not a fixed value: it grows to match the push up to fs(max) = μs·N = 0.50 × 98.10 = 49.05 N, keeping the net force zero. Once the surface begins to slide, the contact switches to kinetic friction fk = μk·N = 0.30 × 98.10 = 29.43 N, which is lower because μk < μs. That sudden drop is why a block can lurch forward when it first breaks free. Kinetic friction acts opposite the velocity, here to the left, so F_net = 60.00 − 29.43 = 30.57 N and a = 30.57 / 10.0 = 3.06 m/s².',
    table: {
      columns: ['Applied force (N)', 'Friction force (N)', 'Net force (N)', 'Acceleration (m/s²)'],
      rows: ['At rest (49.0 N)', 'Sliding (60.0 N)'],
    },
    actions: [
      {
        label: 'Load 49.0 N (static)',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 49, ...wood }),
      },
      {
        label: 'Load 60.0 N (sliding)',
        config: frictionConfig({ mode: 'horizontal', mass: 10, appliedForce: 60, ...wood }),
      },
    ],
  },
  {
    id: 'slope-angle',
    title: 'When does an object slide down a slope?',
    question:
      'As the incline angle rises from 0° to 60°, at what angle does a 10.0 kg wooden block begin to slide down, and how is that angle related to μs?',
    independent: 'Incline angle: 20.0°, 26.5° and 27.0° (the slider covers the full 0° to 60° range).',
    dependent: 'tan θ, maximum static friction and whether the block slides down.',
    controlled: [
      'Mass 10.0 kg',
      'Wood surface: μs = 0.50 and μk = 0.30',
      'No applied push',
      'Block starts at rest in each trial',
    ],
    steps: [
      'Load the 20.0° setup. The run starts; read tan θ, mg sin θ and fs(max). The block stays still.',
      'Record the values for 20.0°, then load 26.5° and record its values. The block is still held.',
      'Press Play and drag Incline angle slowly from 26.5° toward 27.0°. Watch the slip check and the motion state. The critical angle is θc = arctan(μs) = 26.57°.',
      'Load the 27.0° setup. The block slides down; read kinetic friction, net force and acceleration.',
      'Record the values and compare tan θ with μs for each row.',
    ],
    observe:
      'At 20.0°: tan θ = 0.364 ≤ 0.50, mg sin θ = 33.55 N, fs(max) = 46.09 N, the block holds (a = 0.00 m/s²). At 26.5°: tan θ = 0.499 ≤ 0.50, mg sin θ = 43.77 N, fs(max) = 43.90 N, the block still holds. The critical angle is θc = arctan(0.50) = 26.57°. At 27.0°: tan θ = 0.510 > 0.50, mg sin θ = 44.54 N > fs(max) = 43.70 N, so the block starts sliding down. Kinetic friction is 26.22 N, net force is 18.31 N down the slope and acceleration is 1.83 m/s² down the slope.',
    explanation:
      'On a slope, gravity splits into mg sin θ along the slope (downward) and mg cos θ into the slope. The surface pushes back with N = mg cos θ, so the static limit is fs(max) = μs·mg·cos θ. Static friction can hold while mg sin θ ≤ μs·mg·cos θ; dividing both sides by mg·cos θ gives tan θ ≤ μs. The boundary is the critical angle θc = arctan(μs), which is 26.57° for wood. Below it, static friction matches mg sin θ and the net force is zero. Above it, the surplus of gravity along the slope starts the block moving, kinetic friction drops to μk·N = 0.30 × 87.41 = 26.22 N, and a = g(sin θ − μk·cos θ) = 1.83 m/s² down the slope. Mass cancels from the angle condition, so the critical angle is the same for any mass on the same pair of surfaces.',
    table: {
      columns: ['tan θ', 'Max static friction (N)', 'Slides down? (Yes/No)', 'Acceleration down slope (m/s²)'],
      rows: ['20.0°', '26.5°', '27.0°'],
    },
    actions: [
      {
        label: 'Load 20.0° (holds)',
        config: frictionConfig({
          mode: 'incline',
          mass: 10,
          angleDeg: 20,
          appliedForce: 0,
          ...wood,
        }),
      },
      {
        label: 'Load 26.5° (holds)',
        config: frictionConfig({
          mode: 'incline',
          mass: 10,
          angleDeg: 26.5,
          appliedForce: 0,
          ...wood,
        }),
      },
      {
        label: 'Load 27.0° (slides)',
        config: frictionConfig({
          mode: 'incline',
          mass: 10,
          angleDeg: 27,
          appliedForce: 0,
          ...wood,
        }),
      },
    ],
  },
];
