import { compareConfig, singleConfig, type ProjectileSimConfig } from '../simulator/config';

export interface ExperimentAction {
  label: string;
  config: ProjectileSimConfig;
}

export interface ProjectileExperiment {
  id: string;
  title: string;
  question: string;
  changing: string[];
  controlled: string[];
  steps: string[];
  observe: string;
  explanation: string;
  recordPlaceholder: string;
  actions: ExperimentAction[];
}

export const EXPERIMENTS: readonly ProjectileExperiment[] = [
  {
    id: 'angle',
    title: 'Does a 45° launch angle always produce the greatest range?',
    question:
      'With the same launch speed, gravity and launch height, which angle sends the projectile farthest: 15°, 30°, 45°, 60° or 75°?',
    changing: ['Launch angle θ: 15°, 30°, 45°, 60° and 75°'],
    controlled: [
      'Initial speed v₀ = 20.0 m/s',
      'Gravity g = 9.81 m/s² (Earth)',
      'Launch height h₀ = 0.0 m',
      'Air resistance off',
    ],
    steps: [
      'Keep the speed at 20.0 m/s, gravity at Earth (9.81 m/s²), launch height at 0.0 m and air resistance off.',
      'Load the 15° launch, press Play, and read the horizontal range from the flight summary after it lands.',
      'Repeat for 30°, 45°, 60° and 75°. Record each range in the notes box.',
      'Compare the ranges. Notice how the maximum height keeps growing with the angle while the range does not.',
    ],
    observe:
      'The ranges are 20.39 m at 15°, 35.31 m at 30°, 40.77 m at 45°, 35.31 m at 60° and 20.39 m at 75°. The 45° launch goes farthest. Pairs that add to 90° (30° and 60°, 15° and 75°) give the same range.',
    explanation:
      'For a launch from ground level with no air resistance, the range is R = v₀²·sin(2θ)/g. The sine reaches its maximum of 1 when 2θ = 90°, so θ = 45° gives the greatest range, and angles that add to 90° share the same sin(2θ). This is true only under ideal conditions with equal launch and landing heights. Raise the launch point above the ground, or switch on air resistance, and the best angle drops below 45°.',
    recordPlaceholder: '15°: ___ m · 30°: ___ m · 45°: ___ m · 60°: ___ m · 75°: ___ m',
    actions: [
      { label: 'Load 15° launch', config: singleConfig({ speed: 20, angle: 15, height: 0 }) },
      { label: 'Load 30° launch', config: singleConfig({ speed: 20, angle: 30, height: 0 }) },
      { label: 'Load 45° launch', config: singleConfig({ speed: 20, angle: 45, height: 0 }) },
      { label: 'Load 60° launch', config: singleConfig({ speed: 20, angle: 60, height: 0 }) },
      { label: 'Load 75° launch', config: singleConfig({ speed: 20, angle: 75, height: 0 }) },
      {
        label: 'Compare 30° vs 60°',
        config: compareConfig({ speed: 20, angle: 30 }, { speed: 20, angle: 60 }),
      },
    ],
  },
  {
    id: 'speed',
    title: 'How does initial velocity affect range?',
    question:
      'Keep the angle at 45° and the launch point on the ground. What happens to the range when the launch speed doubles?',
    changing: ['Initial speed v₀: 10, 20 and 30 m/s'],
    controlled: [
      'Launch angle θ = 45°',
      'Gravity g = 9.81 m/s² (Earth)',
      'Launch height h₀ = 0.0 m',
      'Air resistance off',
    ],
    steps: [
      'Keep the angle at 45°, gravity at Earth, launch height at 0.0 m and air resistance off.',
      'Load the 10 m/s launch, run it, and record the horizontal range from the flight summary.',
      'Repeat with 20 m/s and 30 m/s. Record each range.',
      'Compare the ranges: how many times larger is the range at 20 m/s than at 10 m/s?',
    ],
    observe:
      'The ranges are 10.19 m at 10 m/s, 40.77 m at 20 m/s and 91.74 m at 30 m/s. Doubling the launch speed multiplies the range by four. Tripling it multiplies the range by nine.',
    explanation:
      'At 45° from ground level the range is R = v₀²/g, so range grows with the square of the launch speed. A faster launch leaves with more horizontal velocity and more upward velocity: it stays in the air longer and covers more ground every second. Air resistance breaks this simple rule because drag grows with the square of the speed and removes energy from the flight.',
    recordPlaceholder: '10 m/s: ___ m · 20 m/s: ___ m · 30 m/s: ___ m',
    actions: [
      { label: 'Load 10 m/s launch', config: singleConfig({ speed: 10, angle: 45, height: 0 }) },
      { label: 'Load 20 m/s launch', config: singleConfig({ speed: 20, angle: 45, height: 0 }) },
      { label: 'Load 30 m/s launch', config: singleConfig({ speed: 30, angle: 45, height: 0 }) },
      {
        label: 'Compare 15 vs 25 m/s',
        config: compareConfig({ speed: 15, angle: 45 }, { speed: 25, angle: 45 }),
      },
    ],
  },
  {
    id: 'gravity',
    title: 'How does gravity affect projectile motion?',
    question:
      'The same 20 m/s launch at 45° from the ground, on Earth, Mars and the Moon. Which one stays in the air longest, and how do height and range compare?',
    changing: ['Gravity g: Earth 9.81, Mars 3.71 and Moon 1.62 m/s²'],
    controlled: [
      'Initial speed v₀ = 20.0 m/s',
      'Launch angle θ = 45°',
      'Launch height h₀ = 0.0 m',
      'Air resistance off',
    ],
    steps: [
      'Keep the speed at 20.0 m/s, the angle at 45°, the height at 0.0 m and air resistance off.',
      'Load the Earth launch (g = 9.81 m/s²), run it, and record the flight time, maximum height and range.',
      'Repeat with Mars (g = 3.71 m/s²) and the Moon (g = 1.62 m/s²).',
      'Compare the three results and look at how the shape of the path changes.',
    ],
    observe:
      'Earth: flight time 2.88 s, maximum height 10.19 m, range 40.77 m. Mars: 7.62 s, 26.95 m, 107.82 m. Moon: 17.46 s, 61.73 m, 246.91 m. Weaker gravity gives a much longer, higher and wider flight.',
    explanation:
      'Gravity is the only acceleration in the ideal model, so every motion quantity follows it. Flight time is t = 2·v₀ sin θ/g, and both the maximum height and the range scale as 1/g for a 45° launch from the ground. The Moon has about one sixth of Earth’s surface gravity (1.62 / 9.81 ≈ 0.165), so the same launch lasts about 6.06 times as long and travels about 6.06 times as far. Air resistance would change this picture, because drag depends on speed rather than on gravity.',
    recordPlaceholder: 'Earth: ___ s, ___ m, ___ m · Mars: ___ · Moon: ___',
    actions: [
      {
        label: 'Load Earth launch',
        config: singleConfig({ speed: 20, angle: 45, height: 0, gravity: 9.81 }),
      },
      {
        label: 'Load Mars launch',
        config: singleConfig({ speed: 20, angle: 45, height: 0, gravity: 3.71 }),
      },
      {
        label: 'Load Moon launch',
        config: singleConfig({ speed: 20, angle: 45, height: 0, gravity: 1.62 }),
      },
      {
        label: 'Compare Earth vs Moon',
        config: compareConfig(
          { speed: 20, angle: 45, height: 0, gravity: 9.81 },
          { speed: 20, angle: 45, height: 0, gravity: 1.62 },
        ),
      },
    ],
  },
  {
    id: 'air',
    title: 'What happens when air resistance is introduced?',
    question:
      'The same 24 m/s launch at 40°: how does the path change when quadratic air drag with k = 0.050 1/m is switched on?',
    changing: ['Air resistance: off, then on with drag coefficient k = 0.050 1/m'],
    controlled: [
      'Initial speed v₀ = 24.0 m/s',
      'Launch angle θ = 40°',
      'Gravity g = 9.81 m/s² (Earth)',
      'Launch height h₀ = 0.0 m',
    ],
    steps: [
      'Load the launch without air resistance, run it, and record the range, maximum height, flight time and final speed.',
      'Load the same launch with air resistance on and k = 0.050 1/m. The dashed curve shows the no-drag path from the same launch.',
      'Or load the comparison to see both paths together. Read the differences in the comparison table.',
      'Watch the horizontal velocity graph: it is a flat line without drag, and it falls when drag is on.',
    ],
    observe:
      'Without drag: range 57.82 m, maximum height 12.13 m, flight time 3.15 s, final speed 24.00 m/s. With drag k = 0.050 1/m: range 21.19 m, maximum height 6.45 m, flight time 2.27 s, final speed 10.58 m/s. The descent is steeper than the ascent, so the curve is no longer a symmetric parabola.',
    explanation:
      'Drag points opposite to the velocity and grows with the square of the speed: a_drag = −k·|v|·v. It removes horizontal speed, so vx is no longer constant and the range falls sharply. On the way up, drag also opposes the upward motion, which lowers the peak. On the way down, drag opposes the fall, so the vertical acceleration is smaller than g and the projectile lands more gently and more steeply. The path becomes asymmetric and the ideal equations no longer apply; the simulator integrates the drag equations numerically with small Runge–Kutta steps.',
    recordPlaceholder: 'No drag: range ___ m, height ___ m · With drag: range ___ m, height ___ m',
    actions: [
      {
        label: 'Load without air resistance',
        config: singleConfig({ speed: 24, angle: 40, height: 0, airResistance: false }),
      },
      {
        label: 'Load with air resistance',
        config: singleConfig({ speed: 24, angle: 40, height: 0, airResistance: true, drag: 0.05 }),
      },
      {
        label: 'Compare both',
        config: compareConfig(
          { speed: 24, angle: 40, height: 0, airResistance: false },
          { speed: 24, angle: 40, height: 0, airResistance: true, drag: 0.05 },
        ),
      },
    ],
  },
  {
    id: 'height',
    title: 'How does launch height affect flight time and range?',
    question:
      'A 15 m/s launch at 30° from 0, 10, 20 and 30 m above the ground. Does a higher launch point change the time in the air and the horizontal range?',
    changing: ['Launch height h₀: 0, 10, 20 and 30 m'],
    controlled: [
      'Initial speed v₀ = 15.0 m/s',
      'Launch angle θ = 30°',
      'Gravity g = 9.81 m/s² (Earth)',
      'Air resistance off',
    ],
    steps: [
      'Keep the speed at 15.0 m/s, the angle at 30°, Earth gravity and air resistance off. The horizontal velocity stays 12.99 m/s in every run.',
      'Load the 0 m launch (ground level), run it, and record the range and flight time.',
      'Repeat from 10 m, 20 m and 30 m. Notice the support post under the launcher and the starting height of the path.',
      'Compare how much each extra 10 m adds to the range and flight time.',
    ],
    observe:
      'The range grows from 19.86 m (h₀ = 0) to 30.97 m (10 m), 37.98 m (20 m) and 43.56 m (30 m). Flight time grows from 1.53 s to 2.38 s, 2.92 s and 3.35 s. Each extra 10 m adds less range than the one before.',
    explanation:
      'The horizontal velocity vx = v₀·cos θ does not change, but starting higher gives the projectile more time to fall. The landing time solves h₀ + v₀ sin θ·t − ½·g·t² = 0, so t = (v₀ sin θ + √(v₀² sin²θ + 2·g·h₀))/g. More height means a longer flight, and the range R = vx·t grows with it. The gain gets smaller with each extra 10 m because the extra flight time grows sublinearly with height: it follows √(v₀² sin²θ + 2gh₀), which is almost linear in h₀ for small heights and only approaches √h₀ once the 2gh₀ term dominates. The projectile is already moving downward, so a higher launch adds less time for each extra metre.',
    recordPlaceholder: '0 m: ___ s, ___ m · 10 m: ___ · 20 m: ___ · 30 m: ___',
    actions: [
      {
        label: 'Load 0 m launch',
        config: singleConfig({ speed: 15, angle: 30, height: 0 }),
      },
      {
        label: 'Load 10 m launch',
        config: singleConfig({ speed: 15, angle: 30, height: 10 }),
      },
      {
        label: 'Load 20 m launch',
        config: singleConfig({ speed: 15, angle: 30, height: 20 }),
      },
      {
        label: 'Load 30 m launch',
        config: singleConfig({ speed: 15, angle: 30, height: 30 }),
      },
      {
        label: 'Compare 0 m vs 20 m',
        config: compareConfig(
          { speed: 15, angle: 30, height: 0 },
          { speed: 15, angle: 30, height: 20 },
        ),
      },
    ],
  },
];
