import { collisionConfig, type CollisionSimConfig } from '../simulator/config';

export interface ExperimentAction {
  label: string;
  config: CollisionSimConfig;
}

export interface CollisionResultsTable {
  columns: string[];
  rows: string[];
}

export interface CollisionExperiment {
  id: string;
  title: string;
  question: string;
  independent: string;
  dependent: string;
  controlled: string[];
  steps: string[];
  observe: string;
  explanation: string;
  table: CollisionResultsTable;
  actions: ExperimentAction[];
}

export const EXPERIMENTS: readonly CollisionExperiment[] = [
  {
    id: 'momentum-conserved',
    title: 'Is momentum conserved in a collision?',
    question:
      'When two objects collide on a frictionless track, is the total momentum after the collision equal to the total momentum before it?',
    independent: 'The masses and initial velocities of the two objects (three different setups).',
    dependent: 'Total momentum before and after the collision, and the difference between them.',
    controlled: [
      'Frictionless, isolated track',
      'Object A starts on the left, Object B on the right',
      'Readings taken before impact and after impact',
    ],
    steps: [
      'Load the Run 1 setup: 2 kg at 6.0 m/s right meets 2 kg at rest, elastic.',
      'Let the run finish. Read total momentum before impact (m₁u₁ + m₂u₂) and after impact (m₁v₁ + m₂v₂) from the readouts and the before/after table.',
      'Record both values and their difference (before minus after) in the results table.',
      'Load Run 2, then Run 3, and record the same readings for each.',
      'Compare the before and after totals for every run.',
    ],
    observe:
      'Run 1: total momentum is 12.00 kg·m/s before and 12.00 kg·m/s after. Run 2: 10.00 before and 10.00 after. Run 3: 24.00 before and 24.00 after. In every run the difference is 0.00 kg·m/s, so total momentum is conserved.',
    explanation:
      "During the collision, A pushes B and B pushes A with equal and opposite forces for the same contact time (Newton's third law). The impulses are equal and opposite, so Δp_A = −Δp_B. With no external horizontal force, the changes cancel and total momentum m₁v₁ + m₂v₂ stays equal to m₁u₁ + m₂u₂. This holds for elastic, inelastic and perfectly inelastic collisions alike.",
    table: {
      columns: ['Total p before (kg·m/s)', 'Total p after (kg·m/s)', 'Difference (kg·m/s)'],
      rows: ['Run 1', 'Run 2', 'Run 3'],
    },
    actions: [
      {
        label: 'Load Run 1',
        config: collisionConfig({
          a: { mass: 2, velocity: 6, position: -4 },
          b: { mass: 2, velocity: 0, position: 4 },
          kind: 'elastic',
        }),
      },
      {
        label: 'Load Run 2',
        config: collisionConfig({
          a: { mass: 3, velocity: 5, position: -5 },
          b: { mass: 5, velocity: -1, position: 5 },
          kind: 'elastic',
        }),
      },
      {
        label: 'Load Run 3',
        config: collisionConfig({
          a: { mass: 4, velocity: 6, position: -4 },
          b: { mass: 1, velocity: 0, position: 4 },
          kind: 'inelastic',
          restitution: 0.5,
        }),
      },
    ],
  },
  {
    id: 'mass-effect',
    title: 'How does mass affect a collision?',
    question:
      'If Object A always moves at 6.0 m/s and Object B starts at rest, how does changing the mass of Object A change the final velocities of both objects?',
    independent: 'Mass of Object A: 1.0 kg, 4.0 kg and 8.0 kg.',
    dependent: 'Final velocities v₁ and v₂ after the collision, and total momentum after.',
    controlled: [
      'Object A initial velocity u₁ = +6.0 m/s',
      'Object B mass m₂ = 2.0 kg and u₂ = 0.0 m/s',
      'Elastic collision (e = 1)',
      'Start positions: A at −4.0 m, B at +4.0 m',
    ],
    steps: [
      'Load the m₁ = 1.0 kg setup and let the run finish.',
      'Read the final velocities v₁ and v₂ and total momentum after from the before/after table.',
      'Record the three readings in the row for m₁ = 1.0 kg.',
      'Load the 4.0 kg setup, run it and record the readings. Repeat with the 8.0 kg setup.',
      'Compare the direction and size of v₁ and v₂ as m₁ grows.',
    ],
    observe:
      'm₁ = 1.0 kg: v₁ = −2.00 m/s (A bounces back), v₂ = +4.00 m/s. m₁ = 4.0 kg: v₁ = +2.00 m/s, v₂ = +8.00 m/s. m₁ = 8.0 kg: v₁ = +3.60 m/s, v₂ = +9.60 m/s. Total momentum after equals the initial value m₁u₁ in every run: 6.00 kg·m/s for 1.0 kg, 24.00 kg·m/s for 4.0 kg and 48.00 kg·m/s for 8.0 kg.',
    explanation:
      'For an elastic collision where B starts at rest, v₁ = ((m₁ − m₂)/(m₁ + m₂))·u₁ and v₂ = (2m₁/(m₁ + m₂))·u₁. When m₁ is lighter than m₂, A reverses direction. When m₁ is heavier than m₂, A keeps moving forward and B leaves faster than A; as m₁ becomes much larger than m₂, v₂ approaches 2u₁ = 12.00 m/s. Momentum is m₁u₁ before and after in every case: 6.00 kg·m/s, 24.00 kg·m/s and 48.00 kg·m/s.',
    table: {
      columns: ['v₁ after (m/s)', 'v₂ after (m/s)', 'Total p after (kg·m/s)'],
      rows: ['m₁ = 1.0 kg', 'm₁ = 4.0 kg', 'm₁ = 8.0 kg'],
    },
    actions: [
      {
        label: 'Load m₁ = 1.0 kg',
        config: collisionConfig({
          a: { mass: 1, velocity: 6, position: -4 },
          b: { mass: 2, velocity: 0, position: 4 },
          kind: 'elastic',
        }),
      },
      {
        label: 'Load m₁ = 4.0 kg',
        config: collisionConfig({
          a: { mass: 4, velocity: 6, position: -4 },
          b: { mass: 2, velocity: 0, position: 4 },
          kind: 'elastic',
        }),
      },
      {
        label: 'Load m₁ = 8.0 kg',
        config: collisionConfig({
          a: { mass: 8, velocity: 6, position: -4 },
          b: { mass: 2, velocity: 0, position: 4 },
          kind: 'elastic',
        }),
      },
    ],
  },
  {
    id: 'elastic-vs-inelastic',
    title: 'Elastic vs. inelastic collisions',
    question:
      'With the same masses and initial velocities, how do e = 1, e = 0.5 and e = 0 change the final velocities and the total kinetic energy?',
    independent: 'Collision type: elastic (e = 1), inelastic (e = 0.5) and perfectly inelastic (e = 0).',
    dependent: 'Final velocities v₁ and v₂, and total kinetic energy before and after.',
    controlled: [
      'Both masses 3.0 kg',
      'u₁ = +6.0 m/s, u₂ = 0.0 m/s',
      'Start positions: A at −4.0 m, B at +4.0 m',
      'Same track and measurement points',
    ],
    steps: [
      'Load the elastic setup (e = 1) and let the run finish.',
      'Read v₁, v₂, KE before and KE after from the before/after table. Record them in the first row.',
      'Load the inelastic setup (e = 0.5), run it and record the same values.',
      'Load the perfectly inelastic setup (e = 0), run it and record the values.',
      'Compare the final velocities and how much kinetic energy remains after each collision.',
    ],
    observe:
      'Elastic (e = 1): v₁ = 0.00 m/s, v₂ = +6.00 m/s; KE stays 54.00 J. Inelastic (e = 0.5): v₁ = +1.50 m/s, v₂ = +4.50 m/s; KE falls from 54.00 J to 33.75 J. Perfectly inelastic (e = 0): both move at +3.00 m/s; KE falls to 27.00 J. Total momentum stays 18.00 kg·m/s in all three runs.',
    explanation:
      'The coefficient of restitution sets how much relative velocity remains after contact: v₂ − v₁ = e·(u₁ − u₂). With e = 1 the relative speed is unchanged, so kinetic energy is conserved. With 0 < e < 1 the objects separate more slowly and the kinetic energy lost is ΔKE = ½·μ·(1 − e²)·(u₁ − u₂)², where μ = m₁m₂/(m₁ + m₂). With e = 0 they share one velocity (v = 18/6 = 3.00 m/s); this is the largest kinetic energy loss possible in a 1D two-body collision with these masses. Momentum is conserved in every case.',
    table: {
      columns: ['v₁ after (m/s)', 'v₂ after (m/s)', 'KE before (J)', 'KE after (J)'],
      rows: ['Elastic (e = 1)', 'Inelastic (e = 0.5)', 'Perfectly inelastic (e = 0)'],
    },
    actions: [
      {
        label: 'Load elastic e = 1',
        config: collisionConfig({
          a: { mass: 3, velocity: 6, position: -4 },
          b: { mass: 3, velocity: 0, position: 4 },
          kind: 'elastic',
        }),
      },
      {
        label: 'Load inelastic e = 0.5',
        config: collisionConfig({
          a: { mass: 3, velocity: 6, position: -4 },
          b: { mass: 3, velocity: 0, position: 4 },
          kind: 'inelastic',
          restitution: 0.5,
        }),
      },
      {
        label: 'Load perfectly inelastic',
        config: collisionConfig({
          a: { mass: 3, velocity: 6, position: -4 },
          b: { mass: 3, velocity: 0, position: 4 },
          kind: 'perfectly-inelastic',
        }),
      },
    ],
  },
  {
    id: 'head-on',
    title: 'What happens when both objects move toward each other?',
    question:
      'When both objects move toward each other, how do their masses and speeds decide the final direction and speed of each object?',
    independent: 'The masses and speeds of the two objects in three head-on setups.',
    dependent: 'Final velocities v₁ and v₂ after the collision, and total momentum.',
    controlled: [
      'Elastic collision (e = 1)',
      'Both objects move toward each other: u₁ > 0 and u₂ < 0',
      'Start positions: A at −5.0 m, B at +5.0 m',
      'Frictionless, isolated track',
    ],
    steps: [
      'Load Setup 1 (2 kg at +4.0 m/s and 2 kg at −4.0 m/s), let it run, and record v₁, v₂ and total momentum before and after.',
      'Load Setup 2 (4 kg at +5.0 m/s and 1 kg at −5.0 m/s) and record the same readings.',
      'Load Setup 3 (1 kg at +6.0 m/s and 6 kg at −2.0 m/s) and record the same readings.',
      'Compare the final directions with the sign of the total momentum for each setup.',
    ],
    observe:
      'Setup 1: v₁ = −4.00 m/s, v₂ = +4.00 m/s; total p = 0.00 kg·m/s before and after, so they bounce back with equal speeds. Setup 2: v₁ = +1.00 m/s, v₂ = +11.00 m/s; total p = +15.00 kg·m/s, so both objects move right. Setup 3: v₁ = −7.71 m/s, v₂ = +0.29 m/s; total p = −6.00 kg·m/s, so the system still drifts left overall.',
    explanation:
      'In a head-on collision the velocities have opposite signs, so momentum is m₁u₁ + m₂u₂ with the signs included. Equal masses moving at equal and opposite velocities have zero total momentum; with e = 1 they exchange velocities and bounce back. When the total momentum is not zero, the final momenta must add up to that same total. The lighter object usually leaves with the larger change in velocity because it has less inertia.',
    table: {
      columns: [
        'v₁ after (m/s)',
        'v₂ after (m/s)',
        'Total p before (kg·m/s)',
        'Total p after (kg·m/s)',
      ],
      rows: ['Setup 1: 2 kg +4, 2 kg −4', 'Setup 2: 4 kg +5, 1 kg −5', 'Setup 3: 1 kg +6, 6 kg −2'],
    },
    actions: [
      {
        label: 'Load Setup 1',
        config: collisionConfig({
          a: { mass: 2, velocity: 4, position: -5 },
          b: { mass: 2, velocity: -4, position: 5 },
          kind: 'elastic',
        }),
      },
      {
        label: 'Load Setup 2',
        config: collisionConfig({
          a: { mass: 4, velocity: 5, position: -5 },
          b: { mass: 1, velocity: -5, position: 5 },
          kind: 'elastic',
        }),
      },
      {
        label: 'Load Setup 3',
        config: collisionConfig({
          a: { mass: 1, velocity: 6, position: -5 },
          b: { mass: 6, velocity: -2, position: 5 },
          kind: 'elastic',
        }),
      },
    ],
  },
  {
    id: 'ke-conserved',
    title: 'Is kinetic energy always conserved?',
    question:
      'Compare elastic and inelastic collisions. Calculate kinetic energy before and after each impact. Is kinetic energy always conserved?',
    independent: 'Collision type: elastic (e = 1), inelastic (e = 0.5) and perfectly inelastic (e = 0).',
    dependent: 'Total kinetic energy before and after, kinetic energy lost, and whether KE is conserved.',
    controlled: [
      'm₁ = 4.0 kg, u₁ = +5.0 m/s',
      'm₂ = 2.0 kg, u₂ = −1.0 m/s',
      'Start positions: A at −5.0 m, B at +5.0 m',
      'Same track and measurement points',
    ],
    steps: [
      'Load the elastic setup (e = 1) and let the run finish. Record KE before, KE after and the KE lost (before minus after).',
      'Answer Yes or No: is kinetic energy conserved in this run?',
      'Load the inelastic setup (e = 0.5) and repeat the readings. Then repeat with the perfectly inelastic setup (e = 0).',
      'Check that total momentum stays 18.00 kg·m/s in all three runs.',
      'Compare the KE lost with the change in the objects’ motion.',
    ],
    observe:
      'Every run starts with KE = 51.00 J (½·4·5² + ½·2·(−1)² = 50 + 1). Elastic: KE after 51.00 J, lost 0.00 J, conserved: Yes. Inelastic (e = 0.5): KE after 33.00 J, lost 18.00 J, conserved: No. Perfectly inelastic (e = 0): KE after 27.00 J, lost 24.00 J, conserved: No. Total momentum is 18.00 kg·m/s before and after every run.',
    explanation:
      'Momentum is conserved in every isolated collision because the internal forces are equal and opposite. Kinetic energy is different: it is a scalar that can convert into internal energy such as thermal energy, sound and permanent deformation. Only a perfectly elastic collision (e = 1) returns all kinetic energy to motion. For e < 1 the loss is ΔKE = ½·μ·(1 − e²)·(u₁ − u₂)². Here μ = (4·2)/(4 + 2) = 1.333 kg and u₁ − u₂ = 6 m/s, so e = 0.5 loses 18 J and e = 0 loses 24 J. Momentum stays 18.00 kg·m/s in every case.',
    table: {
      columns: ['KE before (J)', 'KE after (J)', 'KE lost (J)', 'KE conserved? (Yes/No)'],
      rows: ['Elastic (e = 1)', 'Inelastic (e = 0.5)', 'Perfectly inelastic (e = 0)'],
    },
    actions: [
      {
        label: 'Load elastic e = 1',
        config: collisionConfig({
          a: { mass: 4, velocity: 5, position: -5 },
          b: { mass: 2, velocity: -1, position: 5 },
          kind: 'elastic',
        }),
      },
      {
        label: 'Load inelastic e = 0.5',
        config: collisionConfig({
          a: { mass: 4, velocity: 5, position: -5 },
          b: { mass: 2, velocity: -1, position: 5 },
          kind: 'inelastic',
          restitution: 0.5,
        }),
      },
      {
        label: 'Load perfectly inelastic',
        config: collisionConfig({
          a: { mass: 4, velocity: 5, position: -5 },
          b: { mass: 2, velocity: -1, position: 5 },
          kind: 'perfectly-inelastic',
        }),
      },
    ],
  },
];
