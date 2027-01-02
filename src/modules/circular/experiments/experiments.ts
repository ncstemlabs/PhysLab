import { singleConfig, type CircularSimConfig } from '../simulator/config';

export interface CircularExperimentAction {
  label: string;
  config: CircularSimConfig;
}

export interface CircularResultsTable {
  columns: string[];
  rows: string[];
}

export interface CircularExperiment {
  id: string;
  title: string;
  question: string;
  independent: string;
  dependent: string;
  controlled: string[];
  steps: string[];
  observe: string;
  explanation: string;
  table: CircularResultsTable;
  actions: CircularExperimentAction[];
}

export const CIRCULAR_EXPERIMENTS: readonly CircularExperiment[] = [
  {
    id: 'speed-effect',
    title: 'Does speed affect centripetal acceleration?',
    question:
      'With mass and radius held constant, how does increasing the tangential speed change the centripetal acceleration and centripetal force? Is the change linear or squared?',
    independent: 'Tangential speed: v = 3.0 m/s, 6.0 m/s and 9.0 m/s.',
    dependent: 'Centripetal acceleration a_c and centripetal force F_c, plus the ratio a_c / v².',
    controlled: [
      'Mass m = 2.0 kg',
      'Radius r = 3.0 m',
      'Uniform circular motion, counterclockwise',
      'Duration 8 s; same path and simulator settings for every trial',
    ],
    steps: [
      'Load the v = 3.0 m/s trial. It sets m = 2 kg, r = 3 m and uniform counterclockwise motion.',
      'Read Centripetal acceleration a_c and Centripetal force F_c from the live measurements. You can read them at t = 0 or while the run plays.',
      'Record the values in the first row of the table and calculate a_c / v².',
      'Load the v = 6.0 m/s trial. Read a_c and F_c, record them, and calculate a_c / v².',
      'Load the v = 9.0 m/s trial. Read a_c and F_c, record them, and calculate a_c / v².',
      'Compare the a_c–t and F_c–t graphs. Compare the three rows: when v doubles from 3 to 6 m/s, what happens to a_c? When v triples from 3 to 9 m/s, what happens to a_c?',
    ],
    observe:
      'v = 3.0 m/s: a_c = 3.00 m/s² and F_c = 6.00 N. v = 6.0 m/s: a_c = 12.00 m/s² and F_c = 24.00 N. v = 9.0 m/s: a_c = 27.00 m/s² and F_c = 54.00 N. In every row a_c / v² = 1/3 ≈ 0.333 (1/m): 3/9 = 12/36 = 27/81 = 1/3. Doubling the speed from 3 to 6 m/s makes a_c and F_c 4 times larger; tripling the speed from 3 to 9 m/s makes them 9 times larger. The a_c–t graph is a horizontal line for each uniform run, at a height that is 4 times higher for 6 m/s and 9 times higher for 9 m/s than for 3 m/s.',
    explanation:
      'Centripetal acceleration is a_c = v² / r. With r fixed at 3 m, a_c = v² / 3, so acceleration is proportional to the square of the tangential speed. That is why doubling v multiplies a_c by 2² = 4 and tripling v multiplies it by 3² = 9. The centripetal force F_c = m a_c = m v² / r follows the same squared pattern because the mass stays at 2 kg. The speed arrow gets longer in proportion to v, while the inward acceleration and force arrows grow much faster — for 9 m/s they are nine times the size of the 3 m/s arrows. A larger speed also requires more inward force for the same path, which is why fast turns are harder to hold.',
    table: {
      columns: [
        'Centripetal acceleration a_c (m/s²)',
        'Centripetal force F_c (N)',
        'a_c / v² (1/m)',
      ],
      rows: ['Trial 1: v = 3.0 m/s', 'Trial 2: v = 6.0 m/s', 'Trial 3: v = 9.0 m/s'],
    },
    actions: [
      {
        label: 'Load v = 3.0 m/s',
        config: singleConfig(
          { mass: 2, radius: 3, speed: 3, direction: 'ccw' },
          { duration: 8 },
        ),
      },
      {
        label: 'Load v = 6.0 m/s',
        config: singleConfig(
          { mass: 2, radius: 3, speed: 6, direction: 'ccw' },
          { duration: 8 },
        ),
      },
      {
        label: 'Load v = 9.0 m/s',
        config: singleConfig(
          { mass: 2, radius: 3, speed: 9, direction: 'ccw' },
          { duration: 8 },
        ),
      },
    ],
  },
  {
    id: 'radius-effect',
    title: 'Does radius affect centripetal acceleration?',
    question:
      'With tangential speed and mass held constant, how does changing the radius of the circular path change the centripetal acceleration, angular velocity and period?',
    independent: 'Radius: r = 1.5 m, 3.0 m and 6.0 m.',
    dependent: 'Centripetal acceleration a_c, angular velocity ω and period T.',
    controlled: [
      'Tangential speed v = 6.0 m/s',
      'Mass m = 2.0 kg',
      'Uniform circular motion, counterclockwise',
      'Duration 8 s; same simulator settings for every trial',
    ],
    steps: [
      'Load the r = 1.5 m trial. It keeps v = 6.0 m/s and m = 2 kg with uniform counterclockwise motion.',
      'Read Centripetal acceleration a_c, Angular velocity ω and Period T from the live measurements. Record them in the first row.',
      'Load the r = 3.0 m trial. Read and record a_c, ω and T.',
      'Load the r = 6.0 m trial. Read and record a_c, ω and T.',
      'Check the relationship v = rω for each row by multiplying r by ω.',
      'Compare the rows: as the radius doubles at constant speed, what happens to a_c, ω and T?',
    ],
    observe:
      'r = 1.5 m: v = 6.0 m/s, ω = 4.00 rad/s, a_c = 24.00 m/s², T ≈ 1.57 s. r = 3.0 m: ω = 2.00 rad/s, a_c = 12.00 m/s², T = π ≈ 3.14 s. r = 6.0 m: ω = 1.00 rad/s, a_c = 6.00 m/s², T = 2π ≈ 6.28 s. For every row r × ω = 6.0 m/s and r × a_c = v² = 36 m²/s². Doubling the radius from 1.5 m to 3.0 m halves a_c and ω and doubles the period; doubling again to 6.0 m halves them again and doubles the period again. A larger circle gives the object more time per revolution and needs less inward acceleration to bend the same 6 m/s path.',
    explanation:
      'At constant tangential speed, a_c = v² / r is inversely proportional to r: doubling r halves a_c. Angular velocity is ω = v / r, also inversely proportional to r at constant v, so doubling r halves ω. The period is T = 2πr / v; with v fixed it is directly proportional to r, so doubling the radius doubles the time for one full revolution. Equivalently, T = 2π / ω. The centripetal force F_c = m a_c also halves when r doubles, because the mass is unchanged. In single-object mode the simulator draws larger radii as larger circles on a compressed cube-root scale (radius ∝ ∛r) so all radii stay visible, while the inward acceleration arrow shortens because a_c = v² / r falls. In comparison mode both circles share one linear radius scale.',
    table: {
      columns: [
        'Angular velocity ω (rad/s)',
        'Centripetal acceleration a_c (m/s²)',
        'Period T (s)',
        'r × ω (m/s)',
      ],
      rows: ['Trial 1: r = 1.5 m', 'Trial 2: r = 3.0 m', 'Trial 3: r = 6.0 m'],
    },
    actions: [
      {
        label: 'Load r = 1.5 m',
        config: singleConfig(
          { mass: 2, radius: 1.5, speed: 6, direction: 'ccw' },
          { duration: 8 },
        ),
      },
      {
        label: 'Load r = 3.0 m',
        config: singleConfig(
          { mass: 2, radius: 3, speed: 6, direction: 'ccw' },
          { duration: 8 },
        ),
      },
      {
        label: 'Load r = 6.0 m',
        config: singleConfig(
          { mass: 2, radius: 6, speed: 6, direction: 'ccw' },
          { duration: 8 },
        ),
      },
    ],
  },
  {
    id: 'mass-effect',
    title: 'Does mass affect centripetal acceleration?',
    question:
      'With radius and tangential speed held constant, does changing the mass change the centripetal acceleration needed to stay on the circle? How does it change the centripetal force?',
    independent: 'Mass: m = 0.5 kg, 2.0 kg and 8.0 kg.',
    dependent: 'Centripetal acceleration a_c and centripetal force F_c, plus the ratio F_c / m.',
    controlled: [
      'Radius r = 3.0 m',
      'Tangential speed v = 6.0 m/s',
      'Uniform circular motion, counterclockwise',
      'Duration 8 s; same path and speed for every trial',
    ],
    steps: [
      'Load the m = 0.5 kg trial. It uses r = 3.0 m and v = 6.0 m/s with uniform counterclockwise motion.',
      'Read Centripetal acceleration a_c and Centripetal force F_c. Record them in the first row; the ratio F_c / F_trial 1 is 1 for this trial. Calculate F_c / m.',
      'Load the m = 2.0 kg trial. Read and record a_c and F_c; calculate F_c / m and the ratio F_c / F_trial 1.',
      'Load the m = 8.0 kg trial. Read and record a_c and F_c; calculate F_c / m and the ratio F_c / F_trial 1.',
      'Try moving the Mass slider while the simulation is running: notice that the run does not reset and the force readout changes at once, while a_c stays at 12.00 m/s².',
      'Compare the three rows. Does a_c depend on mass? Does F_c depend on mass, and by what pattern?',
    ],
    observe:
      'm = 0.5 kg: a_c = 12.00 m/s², F_c = 6.00 N. m = 2.0 kg: a_c = 12.00 m/s², F_c = 24.00 N. m = 8.0 kg: a_c = 12.00 m/s², F_c = 96.00 N. In every trial a_c is the same 12.00 m/s² and F_c / m = 12.00 m/s². Centripetal force is directly proportional to mass: four times the mass needs four times the force, and sixteen times the mass needs sixteen times the force. The acceleration arrows stay the same length in all three trials, while the purple net-force arrow grows in proportion to mass. The F_c–t graph jumps to 6 N, 24 N or 96 N as soon as mass changes, even without restarting the run.',
    explanation:
      'The path and the speed are fixed (r = 3 m, v = 6 m/s), so the centripetal acceleration is fixed by the path: a_c = v² / r = 36 / 3 = 12 m/s². Acceleration describes how the velocity direction must change; it does not depend on how heavy the object is. Newton’s second law, F = m a, then says the net inward force required is F_c = m a_c = m × 12. A heavier object has more inertia, so a larger inward force is needed to bend its path by the same amount each second. In the simulation, mass changes neither the speed nor the radius, so a_c stays constant while F_c scales with m.',
    table: {
      columns: [
        'Centripetal acceleration a_c (m/s²)',
        'Centripetal force F_c (N)',
        'F_c / m (m/s²)',
        'F_c / F_trial 1',
      ],
      rows: ['Trial 1: m = 0.5 kg', 'Trial 2: m = 2.0 kg', 'Trial 3: m = 8.0 kg'],
    },
    actions: [
      {
        label: 'Load m = 0.5 kg',
        config: singleConfig(
          { mass: 0.5, radius: 3, speed: 6, direction: 'ccw' },
          { duration: 8 },
        ),
      },
      {
        label: 'Load m = 2.0 kg',
        config: singleConfig(
          { mass: 2, radius: 3, speed: 6, direction: 'ccw' },
          { duration: 8 },
        ),
      },
      {
        label: 'Load m = 8.0 kg',
        config: singleConfig(
          { mass: 8, radius: 3, speed: 6, direction: 'ccw' },
          { duration: 8 },
        ),
      },
    ],
  },
  {
    id: 'omega-speed',
    title: 'How does angular velocity affect tangential speed?',
    question:
      'With radius held constant, how does changing the angular velocity change the tangential speed, centripetal acceleration and centripetal force?',
    independent: 'Angular velocity: ω = 0.5 rad/s, 1.0 rad/s and 2.0 rad/s.',
    dependent: 'Tangential speed v, centripetal acceleration a_c and centripetal force F_c.',
    controlled: [
      'Radius r = 4.0 m',
      'Mass m = 2.0 kg',
      'Uniform circular motion, counterclockwise',
      'Duration 10 s; control mode Angular velocity ω',
    ],
    steps: [
      'Load the ω = 0.5 rad/s trial. It uses r = 4.0 m, m = 2 kg and sets the controls to angular velocity mode; the linked line shows v = rω.',
      'Read Tangential speed v, Centripetal acceleration a_c and Centripetal force F_c. Record them in the first row.',
      'Load the ω = 1.0 rad/s trial. Read and record v, a_c and F_c.',
      'Load the ω = 2.0 rad/s trial. Read and record v, a_c and F_c.',
      'For each row calculate v / ω. Compare it with the radius r = 4.0 m.',
      'Watch the velocity arrow as ω increases. Does v grow in a straight line with ω? What happens to a_c and F_c?',
    ],
    observe:
      'ω = 0.5 rad/s: v = 2.00 m/s, a_c = 1.00 m/s², F_c = 2.00 N. ω = 1.0 rad/s: v = 4.00 m/s, a_c = 4.00 m/s², F_c = 8.00 N. ω = 2.0 rad/s: v = 8.00 m/s, a_c = 16.00 m/s², F_c = 32.00 N. Every row gives v / ω = 4.00 m = r. Doubling ω from 0.5 to 1.0 rad/s doubles v; doubling again to 2.0 rad/s doubles v again, so v is directly proportional to ω. Centripetal acceleration and force do not grow linearly: doubling ω multiplies a_c and F_c by 4, and quadrupling ω multiplies them by 16.',
    explanation:
      'Tangential speed and angular velocity are linked by v = rω. With r fixed at 4 m, v = 4ω, so v is directly proportional to ω: twice the angular velocity means twice the speed along the path. Centripetal acceleration can be written a_c = rω², which is proportional to the square of ω at fixed radius. That is why doubling ω multiplies a_c by 2² = 4, and centripetal force F_c = m r ω² grows by the same factor. In the simulator, choosing Angular velocity ω as the control mode means you edit ω directly; radius changes then preserve ω and recalculate v, while ω changes recalculate v. The constraint v = rω always holds.',
    table: {
      columns: [
        'Tangential speed v (m/s)',
        'Centripetal acceleration a_c (m/s²)',
        'Centripetal force F_c (N)',
        'v / ω (m)',
      ],
      rows: ['Trial 1: ω = 0.5 rad/s', 'Trial 2: ω = 1.0 rad/s', 'Trial 3: ω = 2.0 rad/s'],
    },
    actions: [
      {
        label: 'Load ω = 0.5 rad/s',
        config: singleConfig(
          { mass: 2, radius: 4, speed: 2, direction: 'ccw' },
          { duration: 10, controlMode: 'omega' },
        ),
      },
      {
        label: 'Load ω = 1.0 rad/s',
        config: singleConfig(
          { mass: 2, radius: 4, speed: 4, direction: 'ccw' },
          { duration: 10, controlMode: 'omega' },
        ),
      },
      {
        label: 'Load ω = 2.0 rad/s',
        config: singleConfig(
          { mass: 2, radius: 4, speed: 8, direction: 'ccw' },
          { duration: 10, controlMode: 'omega' },
        ),
      },
    ],
  },
  {
    id: 'faster-on-circle',
    title: 'What happens when an object moves faster around a circle?',
    question:
      'With radius and mass held constant, what happens to the period, frequency, centripetal acceleration and centripetal force when the object moves faster around the same circle?',
    independent: 'Tangential speed: v = 3.0 m/s, 6.0 m/s and 12.0 m/s.',
    dependent: 'Period T, frequency f, centripetal acceleration a_c and centripetal force F_c.',
    controlled: [
      'Radius r = 4.0 m',
      'Mass m = 2.0 kg',
      'Uniform circular motion, counterclockwise',
      'Duration 10 s; same path for every trial',
    ],
    steps: [
      'Load the v = 3.0 m/s trial. It sets r = 4.0 m, m = 2 kg and uniform counterclockwise motion.',
      'Read Period T, Frequency f, Centripetal acceleration a_c and Centripetal force F_c. Record the first row. Notice that the period is about 8.38 s, so one full revolution fits inside the 10 s run.',
      'Load the v = 6.0 m/s trial. Read and record T, f, a_c and F_c.',
      'Load the v = 12.0 m/s trial. Read and record T, f, a_c and F_c. Watch how many completed revolutions the object makes in 10 s.',
      'Compare the rows. When v doubles, what happens to T, f, a_c and F_c? When v is four times larger (3 to 12 m/s), what happens to each quantity?',
      'Look at the θ–t and a_c–t graphs. On the θ–t graph, compare the slope for the three speeds; on the a_c–t graph, compare the heights.',
    ],
    observe:
      'v = 3.0 m/s: T ≈ 8.38 s, f ≈ 0.12 Hz, a_c = 2.25 m/s², F_c = 4.50 N. v = 6.0 m/s: T ≈ 4.19 s, f ≈ 0.24 Hz, a_c = 9.00 m/s², F_c = 18.00 N. v = 12.0 m/s: T ≈ 2.09 s, f ≈ 0.48 Hz, a_c = 36.00 m/s², F_c = 72.00 N. Doubling v from 3 to 6 m/s halves the period and doubles the frequency; quadrupling v from 3 to 12 m/s divides the period by 4 and multiplies the frequency by 4. Over the 10 s run the 3 m/s object completes 1 full revolution, the 6 m/s object completes 2 full revolutions, and the 12 m/s object completes 4 full revolutions. The acceleration and force, however, are not linear in v: doubling v multiplies a_c and F_c by 4, and quadrupling v multiplies them by 16. The θ–t graph is a straight line in each uniform run, and its slope is steeper for faster speeds (ω = 0.75, 1.5 and 3.0 rad/s).',
    explanation:
      'At constant radius, the distance for one full revolution is the circumference 2πr = 2π × 4 = 8π ≈ 25.13 m. Moving faster covers that distance in less time: T = 2πr / v, so T is inversely proportional to v. Frequency is f = 1 / T = v / (2πr), so it is directly proportional to v. Over the run, the number of completed revolutions is the time divided by T, so it grows in the same proportion as v. Angular velocity is ω = v / r, so uniform θ–t graphs are straight lines with slope ω, steeper at higher speed. Centripetal acceleration and force depend on v²: a_c = v² / r and F_c = m v² / r. Doubling v multiplies v² by 4, and quadrupling v multiplies it by 16, so the inward acceleration and force arrows become much longer even though the circle stays the same size.',
    table: {
      columns: [
        'Period T (s)',
        'Frequency f (Hz)',
        'Centripetal acceleration a_c (m/s²)',
        'Centripetal force F_c (N)',
        'Completed revolutions in 10 s',
      ],
      rows: ['Trial 1: v = 3.0 m/s', 'Trial 2: v = 6.0 m/s', 'Trial 3: v = 12.0 m/s'],
    },
    actions: [
      {
        label: 'Load v = 3.0 m/s',
        config: singleConfig(
          { mass: 2, radius: 4, speed: 3, direction: 'ccw' },
          { duration: 10 },
        ),
      },
      {
        label: 'Load v = 6.0 m/s',
        config: singleConfig(
          { mass: 2, radius: 4, speed: 6, direction: 'ccw' },
          { duration: 10 },
        ),
      },
      {
        label: 'Load v = 12.0 m/s',
        config: singleConfig(
          { mass: 2, radius: 4, speed: 12, direction: 'ccw' },
          { duration: 10 },
        ),
      },
    ],
  },
  {
    id: 'constant-speed-acceleration',
    title: 'Does an object accelerate when its speed is constant?',
    question:
      'In uniform circular motion, does an object accelerate when its speed stays constant? How does the velocity vector change at different positions, and which way does the acceleration point?',
    independent:
      'Position around the circle at four angles of the counterclockwise run: 0°, 90°, 180° and 270°.',
    dependent:
      'Tangential speed, the direction of the velocity arrow, the centripetal acceleration magnitude and the direction of the centripetal acceleration arrow.',
    controlled: [
      'Mass m = 2.0 kg',
      'Radius r = 3.0 m',
      'Tangential speed v = 6.0 m/s (constant)',
      'Uniform circular motion; duration 10 s; tangential acceleration a_t = 0',
    ],
    steps: [
      'Load the CCW uniform run. It sets m = 2 kg, r = 3 m, v = 6 m/s, a_t = 0 and counterclockwise rotation for 10 s.',
      'Watch one full revolution. The period is T = 2πr / v = π ≈ 3.14 s. Pause and use Step +0.1 s near the quarter turns at t ≈ 0.79 s (90°), 1.57 s (180°) and 2.36 s (270°). Because Step moves in 0.1 s increments, the angle may be slightly past the exact quarter turn; read the nearest step. You can also let the run end and inspect the sampled points on the graphs.',
      'At each position read Tangential speed and Centripetal acceleration. Record them and describe which way the cyan velocity arrow points.',
      'Record which way the pink centripetal acceleration arrow points at each position. Check that it always points from the object to the centre.',
      'Let the 10 s run finish. Read Completed revolutions and the angular displacement θ. Check how many full turns fit in 10 s.',
      'Load the clockwise run. Compare the velocity arrows at the same positions. Does the speed or the acceleration magnitude change? Which way does the acceleration arrow point now?',
      'Explain how velocity can change when speed stays constant.',
    ],
    observe:
      'At 0° (t = 0 s): v = 6.00 m/s upward (counterclockwise tangent), a_c = 12.00 m/s² to the left, toward the centre. At 90° (t ≈ 0.79 s, top): v = 6.00 m/s to the left, a_c = 12.00 m/s² downward. At 180° (t ≈ 1.57 s, left): v = 6.00 m/s downward, a_c = 12.00 m/s² to the right. At 270° (t ≈ 2.36 s, bottom): v = 6.00 m/s to the right, a_c = 12.00 m/s² upward. The speed is 6.00 m/s and a_c is 12.00 m/s² at every position, so the vectors keep the same lengths. But the velocity arrow rotates with the object: its direction is always tangent to the circle, 90° ahead of the radius. The acceleration arrow always points inward, perpendicular to the velocity. The angular displacement grows by 2.00 rad every second (ω = 2.00 rad/s), reaching 20.00 rad ≈ 1145.9° in 10 s, with 3 completed revolutions and a fractional remainder of 1.15 rad. In the clockwise run, the velocity directions at these positions are reversed, but the speed stays 6.00 m/s, a_c stays 12.00 m/s² inward, θ reaches −20.00 rad and the completed revolution count is still 3.',
    explanation:
      'Acceleration is not the rate of change of speed; it is the rate of change of the velocity vector, which has both magnitude and direction. In uniform circular motion the speed (magnitude) is constant at 6.00 m/s, but the direction of velocity turns continuously. Pick two nearby positions: the velocity arrows point in slightly different directions, so subtracting the first velocity vector from the second gives a small change Δv directed toward the centre. Dividing Δv by Δt gives an acceleration whose magnitude is a_c = v² / r = 6² / 3 = 12 m/s² and whose direction is inward at every instant. Because the acceleration is perpendicular to the velocity, it changes only the direction of motion, never the speed. With v constant and r = 3 m, ω = v / r = 2 rad/s, T = 2π / ω = π ≈ 3.14 s, and the net inward force is F_c = m a_c = 2 × 12 = 24 N. The 10 s run covers θ = ωt = 20 rad, which is 20 / (2π) ≈ 3.18 revolutions, so 3 full revolutions are completed. If the inward force were removed, the object would stop accelerating and move in a straight line along the tangent, because no net force would act on it. The clockwise run has the same speed, the same inward acceleration and the same period; only the sense of rotation, and therefore the sign of θ and ω, changes.',
    table: {
      columns: [
        'Tangential speed v (m/s)',
        'Velocity direction (CCW run)',
        'Centripetal acceleration a_c (m/s²)',
        'Direction of a_c',
      ],
      rows: [
        'Position 0° (t = 0 s)',
        'Position 90° (t ≈ 0.79 s)',
        'Position 180° (t ≈ 1.57 s)',
        'Position 270° (t ≈ 2.36 s)',
      ],
    },
    actions: [
      {
        label: 'Load CCW uniform run',
        config: singleConfig(
          { mass: 2, radius: 3, speed: 6, direction: 'ccw' },
          { duration: 10, motionMode: 'uniform', controlMode: 'speed' },
        ),
      },
      {
        label: 'Load clockwise run',
        config: singleConfig(
          { mass: 2, radius: 3, speed: 6, direction: 'cw' },
          { duration: 10, motionMode: 'uniform', controlMode: 'speed' },
        ),
      },
    ],
  },
];
