export type GlyphId =
  | 'gravity'
  | 'inertia'
  | 'motion'
  | 'projectile'
  | 'collisions'
  | 'friction'
  | 'circular'
  | 'energy';

export interface Concept {
  id: string;
  glyph: GlyphId;
  name: string;
  tagline: string;
  description: string;
  /** Accent colour used by the concept card and its glyph. */
  accent: string;
  /** Route of the module. A missing path means the module is not available. */
  path?: string;
}

export const CONCEPTS: readonly Concept[] = [
  {
    id: 'gravity',
    glyph: 'gravity',
    name: 'Gravity',
    tagline: 'Weight and free fall',
    description:
      'See how gravity sets objects in motion, why mass changes weight but not falling speed, and how height and gravity decide the fall time.',
    accent: '#3fe0cf',
    path: '/gravity',
  },
  {
    id: 'inertia',
    glyph: 'inertia',
    name: 'Inertia',
    tagline: "Newton's first law",
    description:
      'Objects keep doing what they are already doing until a net force acts on them. Explore mass as a measure of resistance to change.',
    accent: '#7aa7ff',
    path: '/inertia',
  },
  {
    id: 'motion',
    glyph: 'motion',
    name: 'Motion',
    tagline: 'Position, velocity, acceleration',
    description:
      'Read motion graphs, separate velocity from acceleration, and connect slope and area to the physical quantities they describe.',
    accent: '#f2b45f',
    path: '/motion',
  },
  {
    id: 'projectile',
    glyph: 'projectile',
    name: 'Projectile Motion',
    tagline: 'Two independent axes',
    description:
      'Launch an object at an angle and see how horizontal motion stays constant while gravity shapes the vertical motion into a parabola.',
    accent: '#b58cff',
    path: '/projectile',
  },
  {
    id: 'collisions',
    glyph: 'collisions',
    name: 'Collisions',
    tagline: 'Momentum and impulse',
    description:
      'Compare elastic and inelastic impacts, then track momentum and kinetic energy before and after two objects meet.',
    accent: '#ff8b9e',
    path: '/collisions',
  },
  {
    id: 'friction',
    glyph: 'friction',
    name: 'Friction',
    tagline: 'Forces between surfaces',
    description:
      'Measure how normal force, surface pair and static versus kinetic friction change the resistance to sliding.',
    accent: '#ff9f6e',
    path: '/friction',
  },
  {
    id: 'circular',
    glyph: 'circular',
    name: 'Circular Motion',
    tagline: 'Centripetal acceleration',
    description:
      'Set an object moving along a circular path and watch its velocity turn, its inward acceleration change, and the centripetal force needed to hold it there.',
    accent: '#4cc9f0',
    path: '/circular',
  },
  {
    id: 'energy',
    glyph: 'energy',
    name: 'Energy',
    tagline: 'Conservation and transfer',
    description:
      'Follow potential energy as it becomes kinetic energy, and measure how much energy leaves the system through friction.',
    accent: '#8ee08a',
  },
];
