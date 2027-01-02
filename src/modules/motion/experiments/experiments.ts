import { compareConfig, singleConfig, type MotionSimConfig } from '../simulator/config';

export interface MotionExperimentAction {
  label: string;
  config: MotionSimConfig;
}

export interface MotionResultsTable {
  columns: string[];
  rows: string[];
}

export interface MotionExperiment {
  id: string;
  title: string;
  question: string;
  independent: string;
  dependent: string;
  controlled: string[];
  steps: string[];
  observe: string;
  explanation: string;
  table: MotionResultsTable;
  actions: MotionExperimentAction[];
}

export const EXPERIMENTS: readonly MotionExperiment[] = [
  {
    id: 'constant-velocity',
    title: 'What does constant velocity look like?',
    question:
      'With zero acceleration, how does position change over equal time intervals, and why is the position–time graph a straight line?',
    independent: 'Elapsed time at equal intervals: t = 0, 2, 4, 6 and 8 s.',
    dependent: 'Position x, the change in position over each 2 s interval, and the shape of the x–t graph.',
    controlled: [
      'Initial position x₀ = −20 m',
      'Initial velocity v₀ = +6.0 m/s',
      'Acceleration a = 0 m/s²',
      'Duration 8 s, same origin and track',
    ],
    steps: [
      'Load the constant-velocity trial. It starts from x₀ = −20 m at v₀ = +6.0 m/s with a = 0 m/s².',
      'Use Pause and Step +0.1 s (or Reset and Step) to read Current position at t = 0, 2, 4, 6 and 8 s. After the run ends, hover or tap the x–t graph to check the recorded points.',
      'Record each position in the table and find the change between consecutive readings.',
      'Open the x–t graph. Check that it is a straight line and that the v–t graph is flat at +6 m/s with the a–t graph flat at 0 m/s².',
      'Compare the changes: is the displacement the same for every 2.0 s interval?',
    ],
    observe:
      'Positions: t = 0 s → −20.00 m; 2 s → −8.00 m; 4 s → 4.00 m; 6 s → 16.00 m; 8 s → 28.00 m. Every 2.0 s interval adds +12.00 m, so 12.00 / 2.0 = +6.00 m/s each time. The x–t graph is a straight line with a constant slope of +6 m/s. The v–t graph is flat at +6 m/s and the a–t graph is flat at 0 m/s². Displacement at 8 s is +48.00 m and total distance is 48.00 m, so average velocity and average speed are both 6.00 m/s.',
    explanation:
      'With a = 0, x(t) = x₀ + v₀t is linear in time: x(t) = −20 + 6t. Equal time intervals give equal displacements v₀·Δt = 6 × 2 = 12 m. On a position–time graph the slope is Δx/Δt, which is the velocity. A constant velocity means a constant slope, and a line with constant slope is straight. Velocity does not change, so v(t) = v₀ + at stays at +6 m/s and acceleration a = Δv/Δt is zero for the whole run.',
    table: {
      columns: ['Position x (m)', 'Change in x per 2 s (m)', 'Velocity from slope (m/s)'],
      rows: ['t = 0 s', 't = 2 s', 't = 4 s', 't = 6 s', 't = 8 s'],
    },
    actions: [
      {
        label: 'Load constant-velocity run',
        config: singleConfig(
          { initialPosition: -20, initialVelocity: 6, acceleration: 0 },
          { duration: 8 },
        ),
      },
    ],
  },
  {
    id: 'acceleration-effect',
    title: 'How does acceleration affect motion?',
    question:
      'With the same initial position and initial velocity, how do accelerations of +2.0, 0.0 and −2.0 m/s² change velocity and position over time?',
    independent: 'Acceleration: +2.0 m/s², 0.0 m/s² and −2.0 m/s².',
    dependent: 'Velocity at t = 4 s and t = 8 s, position at t = 8 s, and the shapes of the motion graphs.',
    controlled: [
      'Initial position x₀ = −20 m',
      'Initial velocity v₀ = +10 m/s',
      'Duration 8 s',
      'Same track, origin and positive direction',
    ],
    steps: [
      'Load the +2.0 m/s² trial. Pause or step near t = 4 s and read Current velocity, then press Play to resume to t = 8 s.',
      'At t = 8 s read Current position, Current velocity and Average velocity. Record the row for +2.0 m/s². If the run has already ended before you take the t = 4 s reading, load the trial again or use the graph cursor to inspect the earlier sample.',
      'Load the 0.0 m/s² trial, repeat the readings at t = 4 s and t = 8 s and record the row.',
      'Load the −2.0 m/s² trial, repeat the readings and record the row. Note the phase pill and the moment velocity changes sign.',
      'Compare the x–t and v–t graphs for the three runs. How does the sign of acceleration change the slope of the v–t graph and the curvature of the x–t graph?',
    ],
    observe:
      '+2.0 m/s²: v = 18.00 m/s at t = 4 s and 26.00 m/s at t = 8 s; x(8) = 124.00 m, displacement +144.00 m, so average velocity is +18.00 m/s. 0.0 m/s²: v stays 10.00 m/s, so v(4) = 10.00 m/s and v(8) = 10.00 m/s; x(8) = 60.00 m, displacement +80.00 m, average velocity +10.00 m/s. −2.0 m/s²: v = 2.00 m/s at t = 4 s and −6.00 m/s at t = 8 s; x(8) = −4.00 m, displacement +16.00 m, average velocity +2.00 m/s. The −2.0 m/s² object slows down, stops at t = 5.00 s at x = 5.00 m, then moves left and speeds up. Its total distance is 34.00 m and average speed is 4.25 m/s. On the v–t graph the slopes are +2.0, 0.0 and −2.0 m/s²; on the x–t graph the +2 run curves upward, the 0 run is straight, and the −2 run curves downward.',
    explanation:
      'Acceleration is the rate of change of velocity, a = Δv/Δt, so constant acceleration changes velocity by a·Δt each second: v(t) = v₀ + at. Position follows x(t) = x₀ + v₀t + ½at². Positive acceleration adds +2 m/s to velocity every second; zero acceleration leaves velocity unchanged; negative acceleration subtracts 2 m/s every second. With a = −2 m/s² and v₀ = +10 m/s, velocity and acceleration point in opposite directions at first, so the object slows down. Velocity reaches zero at t = −v₀/a = 5 s; after that velocity is negative and acceleration is still negative, so they point the same way and the object speeds up to the left. The v–t graph makes this clear: its slope is the acceleration, and it crosses zero at the turn. The x–t graph is a parabola whose curvature depends on the sign of a.',
    table: {
      columns: ['Velocity at t = 4 s (m/s)', 'Velocity at t = 8 s (m/s)', 'Position at t = 8 s (m)', 'Average velocity (m/s)'],
      rows: ['a = +2.0 m/s²', 'a = 0.0 m/s²', 'a = −2.0 m/s²'],
    },
    actions: [
      {
        label: 'Load a = +2.0 m/s²',
        config: singleConfig(
          { initialPosition: -20, initialVelocity: 10, acceleration: 2 },
          { duration: 8 },
        ),
      },
      {
        label: 'Load a = 0.0 m/s²',
        config: singleConfig(
          { initialPosition: -20, initialVelocity: 10, acceleration: 0 },
          { duration: 8 },
        ),
      },
      {
        label: 'Load a = −2.0 m/s²',
        config: singleConfig(
          { initialPosition: -20, initialVelocity: 10, acceleration: -2 },
          { duration: 8 },
        ),
      },
    ],
  },
  {
    id: 'backward-motion',
    title: 'Can an object move backward?',
    question:
      'When initial velocity is negative, how do position, displacement and velocity describe motion to the left, and how does that compare with motion to the right at the same speed?',
    independent: 'Initial velocity: +6.0 m/s (to the right) and −6.0 m/s (to the left).',
    dependent: 'Position at t = 4 s and t = 8 s, displacement at t = 8 s, velocity and total distance.',
    controlled: [
      'Initial position x₀ = +20 m',
      'Acceleration a = 0 m/s²',
      'Duration 8 s',
      'Same track, origin and positive direction',
    ],
    steps: [
      'Load the forward trial with v₀ = +6.0 m/s. Pause or step near t = 4 s and read Current position, then press Play to resume to t = 8 s.',
      'At t = 8 s read Current position, Displacement, Total distance and Current velocity. Record the forward row. If the run has already ended before you take the t = 4 s reading, load the trial again or use the graph cursor to inspect the earlier sample.',
      'Load the backward trial with v₀ = −6.0 m/s. Read the same values at t = 4 s and t = 8 s and record the backward row.',
      'Watch the object cross the origin around t = 3.3 s. Does a negative position mean negative velocity?',
      'Compare the signs of the velocity arrows, displacements and x–t slopes for the two runs.',
    ],
    observe:
      'Forward, v₀ = +6.0 m/s: x = 44.00 m at t = 4 s and 68.00 m at t = 8 s; displacement +48.00 m; total distance 48.00 m; velocity +6.00 m/s (points right). Backward, v₀ = −6.0 m/s: x = −4.00 m at t = 4 s and −28.00 m at t = 8 s; it passes the origin at t = 20/6 ≈ 3.33 s; displacement −48.00 m; total distance 48.00 m; velocity −6.00 m/s (points left). Both objects have speed 6.00 m/s and average speed 6.00 m/s, but opposite velocities and opposite displacements.',
    explanation:
      'Velocity is a vector along the line, so its sign gives the direction: positive to the right, negative to the left. Speed is the magnitude |v| and is 6.00 m/s for both runs. With a = 0, displacement is Δx = v₀t; it is negative when the motion points left. Total distance is the length of the path, |Δx| = 48 m either way. On the x–t graph the forward run slopes upward and the backward run slopes downward, both with gradient magnitude 6 m/s; the v–t graph is a horizontal line at +6 m/s or −6 m/s. Position and velocity are independent pieces of information: the backward object is still right of the origin at t = 2 s even though it is moving left, and later it is left of the origin while still moving left. A negative position only means “left of the origin”; it does not by itself tell you the direction of motion.',
    table: {
      columns: ['Position at t = 4 s (m)', 'Position at t = 8 s (m)', 'Displacement at 8 s (m)', 'Velocity (m/s)'],
      rows: ['Forward: v₀ = +6.0 m/s', 'Backward: v₀ = −6.0 m/s'],
    },
    actions: [
      {
        label: 'Load forward run (+6.0 m/s)',
        config: singleConfig(
          { initialPosition: 20, initialVelocity: 6, acceleration: 0 },
          { duration: 8 },
        ),
      },
      {
        label: 'Load backward run (−6.0 m/s)',
        config: singleConfig(
          { initialPosition: 20, initialVelocity: -6, acceleration: 0 },
          { duration: 8 },
        ),
      },
    ],
  },
  {
    id: 'direction-change',
    title: 'When does an object change direction?',
    question:
      'With an initial velocity to the right and a constant acceleration to the left, when does velocity reach zero, where is the object at that moment, and how does changing v₀ change the turn?',
    independent: 'Initial velocity v₀ = +6.0, +10.0 and +14.0 m/s, with acceleration fixed at −2.0 m/s².',
    dependent: 'Time when velocity reaches zero, the turning position, and the velocity after the turn.',
    controlled: [
      'Initial position x₀ = −20 m',
      'Acceleration a = −2.0 m/s² (points left)',
      'Duration 10 s',
      'Initial velocity points right',
    ],
    steps: [
      'Load the +6.0 m/s trial. Watch the velocity arrow shrink, vanish and then point left.',
      'Pause or step near the moment Current velocity reads 0.00 m/s. Record that time and Current position.',
      'Let the run reach t = 10 s and read Current velocity. Record the +6.0 m/s row.',
      'Repeat for the +10.0 m/s and +14.0 m/s trials, recording the time when v = 0, the turning position, and v at t = 10 s.',
      'Use the v–t graph to check that v crosses zero at the times you recorded, and the x–t graph to see the peak at the turning position.',
    ],
    observe:
      'v₀ = +6.0 m/s: v = 6 − 2t, so v = 0 at t = 3.00 s at x = −11.00 m; at t = 10 s, v = −14.00 m/s. v₀ = +10.0 m/s: v = 0 at t = 5.00 s at x = 5.00 m; at t = 10 s, v = −10.00 m/s. v₀ = +14.0 m/s: v = 0 at t = 7.00 s at x = 29.00 m; at t = 10 s, v = −6.00 m/s. In every run the x–t graph rises to a peak at the turning time and then falls, and the v–t graph is a straight line of slope −2.0 m/s² that crosses zero at the turning time. Before the turn v > 0 and a < 0 (slowing down); after the turn v < 0 and a < 0 (speeding up to the left).',
    explanation:
      'Velocity is zero when v₀ + at = 0, so t_turn = −v₀/a. With a = −2.0 m/s² this is t_turn = v₀ / 2, giving 3 s, 5 s and 7 s. The turning point is the vertex of the position parabola x(t) = x₀ + v₀t + ½at², at x_turn = x₀ + v₀²/(2|a|) = −20 + v₀²/4, which gives −11 m, +5 m and +29 m. A direction change happens only if the zero-velocity time lies inside the run; all three do here, and if the run ended before t_turn the object would only slow down without turning. Acceleration is −2.0 m/s² throughout. Before the turn, velocity points right and acceleration points left, so they oppose and the object slows down. After the turn, velocity points left and acceleration also points left, so they act together and the object speeds up. Negative acceleration therefore does not always mean slowing down; the sign of velocity matters too.',
    table: {
      columns: ['Time when v = 0 (s)', 'Turning position x (m)', 'Velocity at t = 10 s (m/s)', 'Direction after turning'],
      rows: ['v₀ = +6.0 m/s', 'v₀ = +10.0 m/s', 'v₀ = +14.0 m/s'],
    },
    actions: [
      {
        label: 'Load v₀ = +6.0 m/s',
        config: singleConfig(
          { initialPosition: -20, initialVelocity: 6, acceleration: -2 },
          { duration: 10 },
        ),
      },
      {
        label: 'Load v₀ = +10.0 m/s',
        config: singleConfig(
          { initialPosition: -20, initialVelocity: 10, acceleration: -2 },
          { duration: 10 },
        ),
      },
      {
        label: 'Load v₀ = +14.0 m/s',
        config: singleConfig(
          { initialPosition: -20, initialVelocity: 14, acceleration: -2 },
          { duration: 10 },
        ),
      },
    ],
  },
  {
    id: 'distance-vs-displacement',
    title: 'Distance vs. displacement',
    question:
      'How can an out-and-back run and a one-way run travel the same total distance but have different displacements and average velocities?',
    independent:
      'Path shape: an out-and-back reversal (x₀ = 0 m, v₀ = +12 m/s, a = −3.0 m/s²) and a one-way run (x₀ = 0 m, v₀ = +6.0 m/s, a = 0 m/s²).',
    dependent: 'Total distance, displacement, average speed and average velocity at t = 8 s.',
    controlled: [
      'Initial position x₀ = 0 m',
      'Duration 8 s',
      'Same track, origin and positive direction',
      'Both runs are measured at t = 8 s',
    ],
    steps: [
      'Load the out-and-back run. It reverses at t = 4 s; let the run finish at t = 8 s.',
      'Read Total distance, Displacement, Average speed, Average velocity and Current position. Record the first row.',
      'Load the one-way run. Let it finish at t = 8 s and read the same five quantities. Record the second row.',
      'Compare the Total distance readings for the two rows. Then compare the Displacement readings.',
      'Look at the x–t and v–t graphs: how can velocity be positive and then negative while distance keeps growing?',
    ],
    observe:
      'Out-and-back: the object reverses at t = 4.00 s, x = 24.00 m, and returns to x = 0.00 m at t = 8 s. Total distance = 24 + 24 = 48.00 m; displacement Δx = 0.00 m; average speed = 48 / 8 = 6.00 m/s; average velocity = 0 / 8 = 0.00 m/s. One-way: at t = 8 s, x = 48.00 m; total distance = 48.00 m; displacement = +48.00 m; average speed = 6.00 m/s; average velocity = +6.00 m/s. Both runs record the same total distance and average speed, but the out-and-back run has zero displacement and zero average velocity. On the out-and-back x–t graph, position rises to 24 m at t = 4 s and falls back to 0 m; its v–t line starts at +12 m/s, crosses zero at 4 s and ends at −12 m/s.',
    explanation:
      'Distance counts every metre of path, so the out-and-back run accumulates 24 m out plus 24 m back: distance = |24 − 0| + |0 − 24| = 48 m. Distance never decreases, even while position moves back toward the start. Displacement only compares the final and starting positions: Δx = x_final − x₀ = 0 − 0 = 0 m. Average speed uses distance and is a scalar: 48 / 8 = 6 m/s. Average velocity uses displacement and includes direction: 0 / 8 = 0 m/s. During the out-and-back run the velocity changes from +12 m/s to zero at the turn to −12 m/s; instantaneous speed is 12 → 0 → 12 m/s, while the signed velocity becomes negative after the turn. The total distance still grows after the turn because distance adds the magnitude of each leg, not its sign. For the one-way run, displacement and distance are equal because the motion never reverses.',
    table: {
      columns: ['Total distance (m)', 'Displacement Δx (m)', 'Average speed (m/s)', 'Average velocity (m/s)'],
      rows: ['Out-and-back (reversal)', 'One-way (constant velocity)'],
    },
    actions: [
      {
        label: 'Load out-and-back run',
        config: singleConfig(
          { initialPosition: 0, initialVelocity: 12, acceleration: -3 },
          { duration: 8 },
        ),
      },
      {
        label: 'Load one-way run',
        config: singleConfig(
          { initialPosition: 0, initialVelocity: 6, acceleration: 0 },
          { duration: 8 },
        ),
      },
    ],
  },
  {
    id: 'destination-race',
    title: 'Which object reaches the destination first?',
    question:
      'Starting together at x = −30 m, which object reaches the destination x = +20 m first: Object A with v₀ = 6.0 m/s and a = 1.2 m/s², or Object B with v₀ = 3.0 m/s and a = 2.0 m/s²? Do the objects meet during the 8 s run?',
    independent:
      'Object setup: A with v₀ = 6.0 m/s and a = 1.2 m/s², compared with B with v₀ = 3.0 m/s and a = 2.0 m/s².',
    dependent: 'Time to reach x = +20 m, the winner, and whether and when the objects meet.',
    controlled: [
      'Both objects start at x₀ = −30 m',
      'Destination x = +20 m',
      'Duration 8 s',
      'Both objects start together at t = 0 on the same track',
    ],
    steps: [
      'Load the destination race. Comparison mode loads A and B and starts both together at t = 0.',
      'Watch both objects approach the green destination marker at x = +20 m. Note which object reaches it first.',
      'Read the Destination race card for the arrival times of A and B, and the Meeting card for where and when the positions are equal.',
      'Check the velocity–time graph: A starts faster at 6 m/s, while B has the larger acceleration, 2.0 m/s².',
      'Record the arrival times, the winner and the later meeting time and position in the table.',
    ],
    observe:
      'Object A reaches x = +20 m first at t ≈ 5.41 s. Object B reaches it at t ≈ 5.73 s, about 0.32 s later. At A’s arrival time, B is still behind at x ≈ 15.47 m. Although B has the larger acceleration, A’s 3 m/s starting advantage is enough over the 50 m to the destination. They start together at t = 0 (x = −30 m) and meet again at t = 7.50 s at x = 48.75 m, after both have passed the destination: B catches and passes A there. At the end of the 8 s run, A is at 56.40 m and B is at 58.00 m.',
    explanation:
      'For A, x_A(t) = −30 + 6t + 0.6t². Setting x_A = 20 gives 0.6t² + 6t − 50 = 0, so t_A = (−6 + √(36 + 120)) / 1.2 ≈ 5.408 s. For B, x_B(t) = −30 + 3t + t². Setting x_B = 20 gives t² + 3t − 50 = 0, so t_B = (−3 + √(9 + 200)) / 2 ≈ 5.728 s. The earliest positive root is the first arrival in each case. A arrives earlier because its head start in velocity outweighs B’s extra acceleration over this distance; acceleration has more time to matter over a longer race. To find meetings, set x_A = x_B: 0.4t² − 3t = t(0.4t − 3) = 0, giving t = 0 and t = 7.5 s. At t = 7.5 s, x = −30 + 3(7.5) + (7.5)² = 48.75 m. Both roots lie inside the 8 s run, so the objects meet twice: at the shared start and again when B catches A beyond the destination.',
    table: {
      columns: ['Time t (s)', 'Position x (m)', 'What happens'],
      rows: ['Object A reaches destination', 'Object B reaches destination', 'A and B meet again'],
    },
    actions: [
      {
        label: 'Load destination race',
        config: compareConfig(
          { initialPosition: -30, initialVelocity: 6, acceleration: 1.2 },
          { initialPosition: -30, initialVelocity: 3, acceleration: 2 },
          { duration: 8, destination: 20 },
        ),
      },
    ],
  },
];
