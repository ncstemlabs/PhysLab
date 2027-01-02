import type { CSSProperties } from 'react';

const ORIGIN_X = 330;
const TURN_X = 551;
const FINISH_X = 468;

const RULER_TICKS = [-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10];
const RULER_LABELS = [-8, -4, 0, 4, 8];

function tickX(metres: number): number {
  return 54 + ((metres + 10) / 20) * 552;
}

/** One-dimensional path diagram used at the top of the Motion lab. */
function MotionTrackDiagram() {
  return (
    <svg
      className="motion-figure__svg"
      viewBox="0 0 660 224"
      role="img"
      aria-labelledby="motion-intro-diagram-title motion-intro-diagram-desc"
    >
      <title id="motion-intro-diagram-title">
        Distance and displacement on a straight track
      </title>
      <desc id="motion-intro-diagram-desc">
        An object starts at the origin x = 0 metres, travels 8 metres right to a turning point at
        x = +8 metres, then travels 3 metres back left to finish at x = +5 metres. Total distance is
        8 plus 3 = 11 metres. Displacement is +5 metres to the right.
      </desc>

      <defs>
        <linearGradient id="motion-intro-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1420" />
          <stop offset="1" stopColor="#070d15" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="660" height="224" rx="14" fill="url(#motion-intro-bg)" />

      {/* Summary boxes */}
      <rect
        x="54"
        y="14"
        width="250"
        height="30"
        rx="8"
        fill="rgba(242, 180, 95, 0.1)"
        stroke="rgba(242, 180, 95, 0.38)"
      />
      <text x="179" y="33" textAnchor="middle" className="motion-svg-text motion-svg-text--amber">
        distance = 8 + 3 = 11 m
      </text>
      <rect
        x="356"
        y="14"
        width="250"
        height="30"
        rx="8"
        fill="rgba(91, 157, 255, 0.12)"
        stroke="rgba(91, 157, 255, 0.4)"
      />
      <text x="481" y="33" textAnchor="middle" className="motion-svg-text motion-svg-text--blue">
        displacement Δx = +5 − 0 = +5 m
      </text>

      {/* Origin guide */}
      <line
        x1={ORIGIN_X}
        y1="56"
        x2={ORIGIN_X}
        y2="194"
        stroke="rgba(139, 188, 255, 0.45)"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <text x={ORIGIN_X} y="68" textAnchor="middle" className="motion-svg-text">
        origin x = 0
      </text>

      {/* Outward leg */}
      <line
        x1={ORIGIN_X}
        y1="98"
        x2={TURN_X - 8}
        y2="98"
        stroke="#5b9dff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <polygon points={`${TURN_X - 2},98 ${TURN_X - 12},92.5 ${TURN_X - 12},103.5`} fill="#5b9dff" />
      <text x={440} y="84" textAnchor="middle" className="motion-svg-text motion-svg-text--blue">
        outward +8 m
      </text>

      {/* Turn marker */}
      <line x1={TURN_X} y1="98" x2={TURN_X} y2="134" stroke="rgba(242, 180, 95, 0.55)" strokeWidth="1.4" />
      <circle cx={TURN_X} cy="98" r="6" fill="#f2b45f" stroke="#07101a" strokeWidth="2" />
      <text x={TURN_X} y="58" textAnchor="middle" className="motion-svg-text motion-svg-text--amber">
        turn x = +8 m
      </text>

      {/* Return leg */}
      <line
        x1={TURN_X}
        y1="134"
        x2={FINISH_X + 8}
        y2="134"
        stroke="#f2b45f"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <polygon
        points={`${FINISH_X + 2},134 ${FINISH_X + 12},128.5 ${FINISH_X + 12},139.5`}
        fill="#f2b45f"
      />
      <text x={512} y="123" textAnchor="middle" className="motion-svg-text motion-svg-text--amber">
        back −3 m
      </text>

      {/* Start and finish markers */}
      <circle cx={ORIGIN_X} cy="98" r="6" fill="#5b9dff" stroke="#eef5ff" strokeWidth="2" />
      <circle cx={FINISH_X} cy="134" r="6" fill="#f2b45f" stroke="#eef5ff" strokeWidth="2" />
      <text x={FINISH_X} y="154" textAnchor="middle" className="motion-svg-text motion-svg-text--amber">
        finish x = +5 m
      </text>

      {/* Position scale */}
      <line x1="54" y1="188" x2="606" y2="188" stroke="rgba(160, 188, 218, 0.45)" strokeWidth="1" />
      {RULER_TICKS.map((value) => (
        <line
          key={value}
          x1={tickX(value)}
          y1="188"
          x2={tickX(value)}
          y2={value % 4 === 0 ? 195 : 192}
          stroke="rgba(160, 188, 218, 0.5)"
          strokeWidth="1"
        />
      ))}
      {RULER_LABELS.map((value) => (
        <text
          key={value}
          x={tickX(value)}
          y="210"
          textAnchor="middle"
          className={`motion-svg-text${value === 0 ? ' motion-svg-text--origin' : ''}`}
        >
          {value === 0 ? '0' : value > 0 ? `+${value} m` : `−${Math.abs(value)} m`}
        </text>
      ))}
    </svg>
  );
}

interface ConceptCard {
  id: string;
  kind: string;
  name: string;
  text: string;
  example: string;
  formula: string;
  accent: string;
}

const CONCEPTS: readonly ConceptCard[] = [
  {
    id: 'position',
    kind: 'Coordinate',
    name: 'Position',
    text: 'An object’s location relative to a chosen reference point. Pick an origin and a positive direction; the sign of x then tells you which side of the origin the object is on.',
    example: 'x = +5 m is 5 m to the right of the origin; x = −12 m is 12 m to the left.',
    formula: 'x (m) · origin at x = 0',
    accent: '#8bbcff',
  },
  {
    id: 'distance',
    kind: 'Scalar',
    name: 'Distance',
    text: 'The total length of the path actually travelled. It adds up every part of the motion, has no direction and can never decrease.',
    example: 'Walk 8 m out and 3 m back: distance = 8 + 3 = 11 m.',
    formula: 'average speed = total distance / total time',
    accent: '#f2b45f',
  },
  {
    id: 'displacement',
    kind: 'Vector along x',
    name: 'Displacement',
    text: 'The change in position from start to finish, including direction. It depends only on the starting and ending positions, not on the path taken.',
    example: 'Finish 5 m right of the start: Δx = +5 m. Finish 5 m left: Δx = −5 m.',
    formula: 'Δx = x_final − x_initial',
    accent: '#5b9dff',
  },
  {
    id: 'speed',
    kind: 'Scalar',
    name: 'Speed',
    text: 'How quickly an object covers distance. Speed has a size but no direction, so it is never negative.',
    example: 'Distance 11 m in 5 s: average speed = 11 / 5 = 2.2 m/s.',
    formula: 'average speed = total distance / total time',
    accent: '#3fe0cf',
  },
  {
    id: 'velocity',
    kind: 'Vector along x',
    name: 'Velocity',
    text: 'The rate at which position changes, including direction. Positive means motion to the right, negative means motion to the left. Speed is the magnitude of velocity.',
    example: 'Displacement +5 m in 5 s: v_avg = +1 m/s (to the right).',
    formula: 'v_avg = Δx / Δt',
    accent: '#7aa7ff',
  },
  {
    id: 'acceleration',
    kind: 'Vector along x',
    name: 'Acceleration',
    text: 'The rate at which velocity changes. It tells how quickly velocity grows or shrinks and which way the change points — not simply whether the object is slowing down.',
    example: 'Velocity rises from +2 to +8 m/s in 3 s: a = (8 − 2) / 3 = +2 m/s².',
    formula: 'a = Δv / Δt',
    accent: '#ff8b9e',
  },
];

/** Short teaching introduction for one-dimensional motion. */
export function MotionIntro() {
  return (
    <div className="motion-intro">
      <figure className="motion-figure">
        <div className="motion-figure__head">
          <span>Fig. 01 · Distance and displacement on a line</span>
          <span>Start x = 0 → turn +8 m → finish +5 m</span>
        </div>
        <div
          className="motion-figure__scroll"
          tabIndex={0}
          role="group"
          aria-label="Motion diagram. On a narrow screen, scroll sideways to see the full diagram."
        >
          <MotionTrackDiagram />
        </div>
        <p className="motion-figure__hint" aria-hidden="true">
          Scroll sideways inside the diagram to see all of it.
        </p>
        <div className="motion-figure__facts">
          <div className="motion-fact motion-fact--scalar">
            <span className="motion-fact__label">Distance · scalar</span>
            <strong>8 m + 3 m = 11 m</strong>
            <p>Total path length. It has size but no direction.</p>
          </div>
          <div className="motion-fact motion-fact--vector">
            <span className="motion-fact__label">Displacement · vector</span>
            <strong>Δx = +5 − 0 = +5 m</strong>
            <p>Net change in position. Positive means to the right.</p>
          </div>
        </div>
        <figcaption>
          The object travels 11 m in total, yet it ends only 5 m to the right of its start. Distance
          counts every metre travelled; displacement compares only the final and starting positions.
        </figcaption>
      </figure>

      <div className="motion-concept-grid">
        {CONCEPTS.map((concept) => (
          <article
            key={concept.id}
            className={`motion-concept motion-concept--${concept.id}`}
            style={{ '--concept-accent': concept.accent } as CSSProperties}
          >
            <div className="motion-concept__head">
              <span className="motion-concept__tag">{concept.kind}</span>
              <h3>{concept.name}</h3>
            </div>
            <p>{concept.text}</p>
            <p className="motion-concept__example">{concept.example}</p>
            <p className="motion-concept__eq">{concept.formula}</p>
          </article>
        ))}
      </div>

      <p className="motion-intro__note">
        <strong>Speed is a scalar; velocity is a vector.</strong> Speed tells how fast, velocity
        tells how fast <em>and</em> which way. Along a straight line the direction is carried by the
        sign: positive to the right, negative to the left. Acceleration is also a vector, and its
        sign is independent of the sign of velocity.
      </p>
    </div>
  );
}
