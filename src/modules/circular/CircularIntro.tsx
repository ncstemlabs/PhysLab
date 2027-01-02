import type { CSSProperties } from 'react';

const CX = 282;
const CY = 162;
const R = 88;
const THETA_DEG = 35;
const THETA = (THETA_DEG * Math.PI) / 180;

const OBJ = {
  x: CX + R * Math.cos(THETA),
  y: CY - R * Math.sin(THETA),
};

/** Point on screen for a maths-axis vector from the object. */
function along(x: number, y: number): { x: number; y: number } {
  return { x: OBJ.x + x, y: OBJ.y + y };
}

function arrowHead(tipX: number, tipY: number, dirX: number, dirY: number, size = 8): string {
  const baseX = tipX - dirX * size;
  const baseY = tipY - dirY * size;
  const perpX = -dirY;
  const perpY = dirX;
  const half = size * 0.45;
  return `${tipX},${tipY} ${baseX + perpX * half},${baseY + perpY * half} ${
    baseX - perpX * half
  },${baseY - perpY * half}`;
}

/** Top-view circular path diagram with the three main vectors. */
function CircularDiagram() {
  const outwardX = Math.cos(THETA);
  const outwardY = -Math.sin(THETA); // screen coordinates: y increases downward
  const inwardX = -outwardX;
  const inwardY = -outwardY;
  const tangentX = -Math.sin(THETA);
  const tangentY = -Math.cos(THETA);

  const velocityTip = along(tangentX * 86, tangentY * 86);
  const acTip = along(inwardX * 60, inwardY * 60);
  const acStart = along(0, 0);

  // Force arrow is shifted slightly to one side so both inward arrows are clear.
  const offsetX = 0.5736 * 15;
  const offsetY = 0.8192 * 15;
  const forceStart = along(offsetX, offsetY);
  const forceTip = along(offsetX + inwardX * 88, offsetY + inwardY * 88);
  const forceMid = { x: (forceStart.x + forceTip.x) / 2, y: (forceStart.y + forceTip.y) / 2 };

  const arcR = 52;
  const arcEnd = { x: CX + arcR * Math.cos(THETA), y: CY - arcR * Math.sin(THETA) };
  // Keep the θ label between the reference ray and the force arrow, clear of both.
  const thetaLabelAngle = (12 * Math.PI) / 180;
  const thetaLabel = {
    x: CX + 64 * Math.cos(thetaLabelAngle),
    y: CY - 64 * Math.sin(thetaLabelAngle),
  };

  return (
    <svg
      className="circular-figure__svg"
      viewBox="0 0 720 306"
      role="img"
      aria-labelledby="circular-intro-diagram-title circular-intro-diagram-desc"
    >
      <title id="circular-intro-diagram-title">Circular motion seen from above</title>
      <desc id="circular-intro-diagram-desc">
        An object travels counterclockwise on a circle of radius r around a centre point. Its
        tangential velocity v points along the tangent in the direction of motion. Centripetal
        acceleration a_c and net centripetal force F_c both point from the object toward the
        centre. The angular displacement θ is the angle swept from the reference ray at 0 degrees.
      </desc>

      <defs>
        <linearGradient id="circular-intro-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1420" />
          <stop offset="1" stopColor="#070d15" />
        </linearGradient>
        <radialGradient id="circular-intro-disc" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgba(76, 201, 240, 0.12)" />
          <stop offset="0.75" stopColor="rgba(76, 201, 240, 0.04)" />
          <stop offset="1" stopColor="rgba(76, 201, 240, 0.015)" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="720" height="306" rx="14" fill="url(#circular-intro-bg)" />

      {/* Title strip */}
      <text x="30" y="30" className="circular-svg-text circular-svg-text--head">
        TOP VIEW · COUNTERCLOCKWISE
      </text>
      <text x="30" y="46" className="circular-svg-text circular-svg-text--dim">
        One object, shown with its instantaneous vectors
      </text>

      {/* Circular path */}
      <circle cx={CX} cy={CY} r={R} fill="url(#circular-intro-disc)" stroke="rgba(76, 201, 240, 0.6)" strokeWidth="1.8" />
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(76, 201, 240, 0.12)" strokeWidth="7" />

      {/* Crosshair axes */}
      <line x1={CX - R - 18} y1={CY} x2={CX + R + 22} y2={CY} stroke="rgba(122, 148, 176, 0.16)" strokeDasharray="2 6" />
      <line x1={CX} y1={CY - R - 18} x2={CX} y2={CY + R + 18} stroke="rgba(122, 148, 176, 0.16)" strokeDasharray="2 6" />

      {/* Degree ticks */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
        const a = (deg * Math.PI) / 180;
        const inner = R + 5;
        const outer = inner + (deg % 90 === 0 ? 5 : 2.5);
        return (
          <line
            key={deg}
            x1={CX + inner * Math.cos(a)}
            y1={CY - inner * Math.sin(a)}
            x2={CX + outer * Math.cos(a)}
            y2={CY - outer * Math.sin(a)}
            stroke="rgba(148, 180, 214, 0.34)"
          />
        );
      })}
      <text x={CX + R + 15} y={CY - 6} textAnchor="middle" className="circular-svg-text circular-svg-text--dim">
        0°
      </text>
      <text x={CX} y={CY - R - 12} textAnchor="middle" className="circular-svg-text circular-svg-text--dim">
        90°
      </text>
      <text x={CX - R - 15} y={CY - 6} textAnchor="middle" className="circular-svg-text circular-svg-text--dim">
        180°
      </text>
      <text x={CX} y={CY + R + 18} textAnchor="middle" className="circular-svg-text circular-svg-text--dim">
        270°
      </text>

      {/* Reference ray and angular displacement */}
      <line x1={CX} y1={CY} x2={CX + R + 24} y2={CY} stroke="rgba(180, 205, 235, 0.36)" strokeDasharray="3 5" />
      <path
        d={`M ${CX + arcR} ${CY} A ${arcR} ${arcR} 0 0 0 ${arcEnd.x} ${arcEnd.y}`}
        fill="none"
        stroke="rgba(139, 188, 255, 0.85)"
        strokeWidth="1.6"
      />
      <path
        d={`M ${CX} ${CY} L ${CX + arcR} ${CY} A ${arcR} ${arcR} 0 0 0 ${arcEnd.x} ${arcEnd.y} Z`}
        fill="rgba(91, 157, 255, 0.1)"
      />
      <polygon
        points={arrowHead(
          arcEnd.x,
          arcEnd.y,
          -Math.sin(THETA),
          -Math.cos(THETA),
          6,
        )}
        fill="rgba(139, 188, 255, 0.9)"
      />
      <text x={thetaLabel.x} y={thetaLabel.y + 4} textAnchor="middle" className="circular-svg-text circular-svg-text--blue">
        θ
      </text>

      {/* Radius line */}
      <line x1={CX} y1={CY} x2={OBJ.x} y2={OBJ.y} stroke="rgba(76, 201, 240, 0.64)" strokeWidth="1.5" />
      <text
        x={(CX + OBJ.x) / 2 - 12}
        y={(CY + OBJ.y) / 2 + 16}
        textAnchor="middle"
        className="circular-svg-text circular-svg-text--cyan"
      >
        r
      </text>

      {/* Centre */}
      <circle cx={CX} cy={CY} r="6.5" fill="rgba(7, 12, 20, 0.9)" stroke="rgba(76, 201, 240, 0.55)" />
      <circle cx={CX} cy={CY} r="3" fill="#eef5ff" />
      <text x={CX - 11} y={CY + 18} textAnchor="end" className="circular-svg-text circular-svg-text--dim">
        centre
      </text>

      {/* Velocity vector */}
      <line x1={OBJ.x} y1={OBJ.y} x2={velocityTip.x} y2={velocityTip.y} stroke="#3fe0cf" strokeWidth="2.4" strokeLinecap="round" />
      <polygon points={arrowHead(velocityTip.x, velocityTip.y, tangentX, tangentY, 9)} fill="#3fe0cf" />
      <text x={velocityTip.x - 10} y={velocityTip.y - 5} textAnchor="end" className="circular-svg-text circular-svg-text--velocity">
        v tangent
      </text>

      {/* Centripetal acceleration vector */}
      <line x1={acStart.x} y1={acStart.y} x2={acTip.x} y2={acTip.y} stroke="#ff8b9e" strokeWidth="2.2" strokeLinecap="round" />
      <polygon points={arrowHead(acTip.x, acTip.y, inwardX, inwardY, 8)} fill="#ff8b9e" />
      <text x={acTip.x - 2} y={acTip.y - 12} textAnchor="middle" className="circular-svg-text circular-svg-text--accel">
        a_c inward
      </text>

      {/* Net centripetal force vector */}
      <line x1={forceStart.x} y1={forceStart.y} x2={forceTip.x} y2={forceTip.y} stroke="#b58cff" strokeWidth="2.3" strokeLinecap="round" />
      <polygon points={arrowHead(forceTip.x, forceTip.y, inwardX, inwardY, 8)} fill="#b58cff" />
      <text x={forceMid.x - 4} y={forceMid.y + 34} textAnchor="middle" className="circular-svg-text circular-svg-text--force">
        F_c inward
      </text>

      {/* Object */}
      <circle cx={OBJ.x} cy={OBJ.y} r="7.5" fill="#4cc9f0" stroke="#eef7ff" strokeWidth="2" />
      <text x={OBJ.x + 15} y={OBJ.y + 4} className="circular-svg-text circular-svg-text--strong">
        object
      </text>

      {/* Legend panel */}
      <rect x="438" y="56" width="256" height="220" rx="12" fill="rgba(10, 18, 29, 0.8)" stroke="rgba(148, 180, 214, 0.2)" />
      <text x="454" y="78" className="circular-svg-text circular-svg-text--head">
        VECTORS &amp; ANGLES
      </text>

      <line x1="454" y1="99" x2="474" y2="99" stroke="#3fe0cf" strokeWidth="2.4" strokeLinecap="round" />
      <text x="482" y="102" className="circular-svg-text circular-svg-text--strong">
        v tangential velocity
      </text>
      <text x="482" y="114" className="circular-svg-text circular-svg-text--dim">
        tangent, in direction of motion
      </text>

      <line x1="454" y1="134" x2="474" y2="134" stroke="#ff8b9e" strokeWidth="2.2" strokeLinecap="round" />
      <text x="482" y="137" className="circular-svg-text circular-svg-text--strong">
        a_c centripetal acceleration
      </text>
      <text x="482" y="149" className="circular-svg-text circular-svg-text--dim">
        always toward the centre
      </text>

      <line x1="454" y1="169" x2="474" y2="169" stroke="#b58cff" strokeWidth="2.3" strokeLinecap="round" />
      <text x="482" y="172" className="circular-svg-text circular-svg-text--strong">
        F_c net centripetal force
      </text>
      <text x="482" y="184" className="circular-svg-text circular-svg-text--dim">
        inward, size F_c = m a_c
      </text>

      <line x1="454" y1="204" x2="474" y2="204" stroke="rgba(76, 201, 240, 0.75)" strokeWidth="1.6" />
      <text x="482" y="207" className="circular-svg-text circular-svg-text--strong">
        r radius
      </text>
      <text x="482" y="219" className="circular-svg-text circular-svg-text--dim">
        centre to object, always positive
      </text>

      <path d="M 454 236 h 20" fill="none" stroke="rgba(139, 188, 255, 0.85)" strokeWidth="1.6" />
      <text x="482" y="240" className="circular-svg-text circular-svg-text--strong">
        θ angular displacement
      </text>
      <text x="482" y="252" className="circular-svg-text circular-svg-text--dim">
        from 0° ray, in radians
      </text>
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
    id: 'circular-motion',
    kind: 'The path',
    name: 'Circular Motion',
    text: 'Circular motion occurs when an object travels along a circular path around a central point. In a top view the path is a circle, and the object’s position is set by its angle θ from a reference ray.',
    example: 'A ball whirled on a string in a horizontal circle, or a car rounding a bend at constant speed.',
    formula: 'path: circle of radius r around a centre',
    accent: '#4cc9f0',
  },
  {
    id: 'angular-displacement',
    kind: 'Angle',
    name: 'Angular Displacement',
    text: 'The angle through which an object rotates about the centre, measured from a reference ray. Angles are measured in radians: one full turn is 2π rad = 360°, so 1 rad ≈ 57.3°.',
    example: 'Turning from the 0° ray to the 90° position sweeps θ = π/2 rad ≈ 1.57 rad.',
    formula: 'θ = s / r (rad) · counterclockwise +, clockwise −',
    accent: '#8bbcff',
  },
  {
    id: 'angular-velocity',
    kind: 'Rate of rotation',
    name: 'Angular Velocity',
    text: 'The rate at which angular displacement changes. It tells how fast the angle sweeps out, and its sign gives the direction: positive for counterclockwise, negative for clockwise.',
    example: 'A quarter turn (π/2 rad) in 0.5 s gives ω = (π/2) / 0.5 ≈ 3.14 rad/s.',
    formula: 'ω = Δθ / Δt · rad/s',
    accent: '#7aa7ff',
  },
  {
    id: 'period',
    kind: 'One full turn',
    name: 'Period',
    text: 'The time required to complete one full revolution: 360° or 2π rad. A larger period means the object takes longer to go around the circle.',
    example: 'For ω = 2 rad/s, T = 2π / 2 ≈ 3.14 s per revolution.',
    formula: 'T = 2π / |ω| = 2πr / v · s',
    accent: '#f2b45f',
  },
  {
    id: 'frequency',
    kind: 'Turns per second',
    name: 'Frequency',
    text: 'The number of complete revolutions per second, measured in hertz (Hz). Frequency and period are reciprocals: a short period means a high frequency.',
    example: 'If one revolution takes 2 s, f = 1 / 2 = 0.5 Hz: half a revolution each second.',
    formula: 'f = 1 / T = |ω| / 2π · Hz',
    accent: '#f7d56b',
  },
  {
    id: 'tangential-speed',
    kind: 'Speed along the path',
    name: 'Tangential Speed',
    text: 'The speed of the object along its circular path. It is tangent to the circle, perpendicular to the radius, and linked to angular velocity by v = rω. At the same ω, a larger radius gives a faster tangential speed.',
    example: 'r = 3 m and ω = 2 rad/s: v = 3 × 2 = 6 m/s along the tangent.',
    formula: 'v = rω · m/s',
    accent: '#3fe0cf',
  },
  {
    id: 'centripetal-acceleration',
    kind: 'Inward acceleration',
    name: 'Centripetal Acceleration',
    text: 'Velocity is a vector. Even when the speed stays constant, the direction of velocity keeps changing, so the object accelerates toward the centre of the circle. This inward acceleration is perpendicular to the velocity.',
    example: 'v = 6 m/s and r = 3 m: a_c = 6² / 3 = 12 m/s² inward. Check: rω² = 3 × 2² = 12 m/s².',
    formula: 'a_c = v² / r = rω² · m/s²',
    accent: '#ff8b9e',
  },
  {
    id: 'centripetal-force',
    kind: 'Net inward force',
    name: 'Centripetal Force',
    text: 'The net inward force required to keep an object moving in a circle. Centripetal force is not a separate kind of force: it is the name for the net inward force, supplied by tension, gravity, friction, a normal force, or a combination of them.',
    example: 'm = 2 kg and a_c = 12 m/s²: F_c = 2 × 12 = 24 N directed toward the centre.',
    formula: 'F_c = m a_c = m v² / r = m r ω² · N',
    accent: '#b58cff',
  },
];

/** Short teaching introduction with the main circular motion concepts. */
export function CircularIntro() {
  return (
    <div className="circular-intro">
      <figure className="circular-figure">
        <div className="circular-figure__head">
          <span>Fig. 01 · Circular path seen from above</span>
          <span>Radius r · angle θ from the 0° ray</span>
        </div>
        <div
          className="circular-figure__scroll"
          tabIndex={0}
          role="group"
          aria-label="Circular motion diagram. On a narrow screen, scroll sideways to see the full diagram."
        >
          <CircularDiagram />
        </div>
        <p className="circular-figure__hint" aria-hidden="true">
          Scroll sideways inside the diagram to see all of it.
        </p>
        <div className="circular-figure__facts">
          <div className="circular-fact circular-fact--velocity">
            <span className="circular-fact__label">Velocity · tangent</span>
            <strong>v = rω</strong>
            <p>Always perpendicular to the radius and pointing along the direction of motion.</p>
          </div>
          <div className="circular-fact circular-fact--acceleration">
            <span className="circular-fact__label">Acceleration · inward</span>
            <strong>a_c = v² / r = rω²</strong>
            <p>Points to the centre even when the speed is constant.</p>
          </div>
          <div className="circular-fact circular-fact--force">
            <span className="circular-fact__label">Net force · inward</span>
            <strong>F_c = m a_c</strong>
            <p>The net inward force, supplied by real forces. It is not a new kind of force.</p>
          </div>
        </div>
        <figcaption>
          The object’s velocity arrow is always tangent to the circle. Its centripetal acceleration
          and net centripetal force arrows both point to the centre. If the inward force stopped,
          no force would pull the object toward the centre; by inertia it would move along the
          tangent in a straight line. The simulator below draws these vectors from the actual
          motion at every instant.
        </figcaption>
      </figure>

      <div className="circular-concept-grid">
        {CONCEPTS.map((concept) => (
          <article
            key={concept.id}
            className={`circular-concept circular-concept--${concept.id}`}
            style={{ '--concept-accent': concept.accent } as CSSProperties}
          >
            <div className="circular-concept__head">
              <span className="circular-concept__tag">{concept.kind}</span>
              <h3>{concept.name}</h3>
            </div>
            <p>{concept.text}</p>
            <p className="circular-concept__example">{concept.example}</p>
            <p className="circular-concept__eq">{concept.formula}</p>
          </article>
        ))}
      </div>

      <p className="circular-intro__note">
        <strong>Constant speed is not zero acceleration.</strong> Speed is the magnitude of
        velocity. Velocity also has a direction, and on a circle that direction changes every
        instant. The inward acceleration needed for this change is centripetal acceleration. Its
        cause is the net inward force, centripetal force — not an extra, separate force on the
        object.
      </p>
    </div>
  );
}
