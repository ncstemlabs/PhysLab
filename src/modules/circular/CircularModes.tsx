import { Button } from '../../components/ui/Controls';
import { singleConfig, type CircularSimConfig } from './simulator/config';

interface CircularModesProps {
  config: CircularSimConfig;
  /** Load a ready setup into the simulator and run it. */
  onLoad: (config: CircularSimConfig) => void;
}

const UNIFORM_CONFIG: CircularSimConfig = singleConfig(
  { mass: 2, radius: 3, speed: 6, direction: 'ccw' },
  { duration: 10, motionMode: 'uniform', controlMode: 'speed' },
);

const NON_UNIFORM_CONFIG: CircularSimConfig = singleConfig(
  { mass: 2, radius: 3, speed: 6, direction: 'ccw' },
  {
    duration: 10,
    motionMode: 'nonUniform',
    controlMode: 'speed',
    tangentialAcceleration: 2,
  },
);

/** Four equally spaced ghost dots for uniform motion. */
function UniformSketch() {
  const cx = 66;
  const cy = 62;
  const r = 40;
  const angles = [0, 90, 180, 270];
  return (
    <svg className="mode-sketch" viewBox="0 0 280 124" aria-hidden="true" focusable="false">
      <circle cx={cx} cy={cy} r={r} fill="rgba(76, 201, 240, 0.05)" stroke="rgba(76, 201, 240, 0.5)" />
      {angles.map((deg) => {
        const a = (deg * Math.PI) / 180;
        const x = cx + r * Math.cos(a);
        const y = cy - r * Math.sin(a);
        const tx = -Math.sin(a);
        const ty = -Math.cos(a);
        return (
          <g key={deg}>
            <line x1={x} y1={y} x2={x + tx * 22} y2={y + ty * 22} stroke="#3fe0cf" strokeWidth="2" strokeLinecap="round" />
            <polygon
              points={`${x + tx * 25},${y + ty * 25} ${x + tx * 17 - ty * 3.5},${y + ty * 17 + tx * 3.5} ${x + tx * 17 + ty * 3.5},${y + ty * 17 - tx * 3.5}`}
              fill="#3fe0cf"
            />
            <circle cx={x} cy={y} r="3.4" fill="#4cc9f0" />
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="2.6" fill="#eef5ff" />
      <text x="130" y="42" className="mode-sketch__title">
        Equal gaps
      </text>
      <text x="130" y="58" className="mode-sketch__text">
        Equal angles in equal times.
      </text>
      <text x="130" y="76" className="mode-sketch__text">
        Same v, same ω, same a_c.
      </text>
      <text x="130" y="94" className="mode-sketch__accent">
        a_t = 0
      </text>
    </svg>
  );
}

/** Dots whose spacing grows along the path, with a tangential arrow. */
function NonUniformSketch() {
  const cx = 66;
  const cy = 62;
  const r = 40;
  const angles = [0, 20, 46, 79, 120, 170];
  return (
    <svg className="mode-sketch" viewBox="0 0 280 124" aria-hidden="true" focusable="false">
      <circle cx={cx} cy={cy} r={r} fill="rgba(242, 180, 95, 0.045)" stroke="rgba(242, 180, 95, 0.45)" />
      {angles.map((deg, index) => {
        const a = (deg * Math.PI) / 180;
        const x = cx + r * Math.cos(a);
        const y = cy - r * Math.sin(a);
        return <circle key={deg} cx={x} cy={y} r={index === angles.length - 1 ? 3.8 : 2.5} fill={index === angles.length - 1 ? '#f2b45f' : 'rgba(242, 180, 95, 0.55)'} />;
      })}
      <circle cx={cx} cy={cy} r="2.6" fill="#eef5ff" />
      {/* Current position at 35° with velocity, inward a_c, tangential a_t and total a. */}
      {(() => {
        const a = (35 * Math.PI) / 180;
        const x = cx + r * Math.cos(a);
        const y = cy - r * Math.sin(a);
        const tx = -Math.sin(a);
        const ty = -Math.cos(a);
        const ix = -Math.cos(a);
        const iy = Math.sin(a);
        return (
          <g>
            <line x1={x} y1={y} x2={x + tx * 34} y2={y + ty * 34} stroke="#3fe0cf" strokeWidth="2.3" strokeLinecap="round" />
            <polygon points={`${x + tx * 38},${y + ty * 38} ${x + tx * 29 - ty * 3.5},${y + ty * 29 + tx * 3.5} ${x + tx * 29 + ty * 3.5},${y + ty * 29 - tx * 3.5}`} fill="#3fe0cf" />
            <line x1={x} y1={y} x2={x + ix * 26} y2={y + iy * 26} stroke="#ff8b9e" strokeWidth="2" strokeLinecap="round" />
            <line x1={x + ix * 8} y1={y + iy * 8} x2={x + ix * 8 + tx * 18} y2={y + iy * 8 + ty * 18} stroke="#f7d56b" strokeWidth="2" strokeLinecap="round" />
            <polygon points={`${x + ix * 8 + tx * 22},${y + iy * 8 + ty * 22} ${x + ix * 8 + tx * 14 - ty * 3},${y + iy * 8 + ty * 14 + tx * 3} ${x + ix * 8 + tx * 14 + ty * 3},${y + iy * 8 + ty * 14 - tx * 3}`} fill="#f7d56b" />
            <circle cx={x} cy={y} r="4.6" fill="#ffb86b" stroke="#fff5e6" strokeWidth="1.4" />
          </g>
        );
      })()}
      <text x="130" y="42" className="mode-sketch__title">
        Growing gaps
      </text>
      <text x="130" y="58" className="mode-sketch__text">
        Speed rises along the path.
      </text>
      <text x="130" y="76" className="mode-sketch__text">
        a_t changes speed; a_c turns it.
      </text>
      <text x="130" y="94" className="mode-sketch__accent mode-sketch__accent--amber">
        a_total = √(a_t² + a_c²)
      </text>
    </svg>
  );
}

/** Uniform vs non-uniform explanation with buttons that load real setups. */
export function CircularModes({ config, onLoad }: CircularModesProps) {
  const activeMode = config.motionMode;

  return (
    <div className="circular-modes">
      <div className="circular-mode-grid">
        <article
          className={`circular-mode circular-mode--uniform${activeMode === 'uniform' ? ' is-active' : ''}`}
          aria-labelledby="circular-mode-uniform-title"
        >
          <header className="circular-mode__head">
            <div>
              <p className="circular-mode__tag">Mode 01 · constant speed</p>
              <h3 id="circular-mode-uniform-title">Uniform Circular Motion</h3>
            </div>
            {activeMode === 'uniform' ? <span className="circular-mode__badge">Active in simulator</span> : null}
          </header>
          <div className="circular-mode__visual">
            <UniformSketch />
          </div>
          <ul className="circular-mode__list">
            <li>Tangential speed v stays constant around the whole circle.</li>
            <li>Angular velocity ω = v / r stays constant; the period T and frequency f do not change.</li>
            <li>Centripetal acceleration a_c = v² / r = rω² has constant magnitude and always points to the centre.</li>
            <li>The velocity arrow keeps its length but continuously changes direction, so the object accelerates.</li>
            <li>Tangential acceleration a_t = 0, so total acceleration equals a_c.</li>
          </ul>
          <div className="circular-mode__formulas" aria-label="Uniform circular motion conditions">
            <span>v = constant</span>
            <span>ω = constant</span>
            <span>|a_c| = v² / r = constant</span>
            <span>a_t = 0</span>
          </div>
          <div className="circular-mode__action">
            <Button
              variant={activeMode === 'uniform' ? 'secondary' : 'primary'}
              onClick={() => onLoad(UNIFORM_CONFIG)}
              ariaLabel="Load and run uniform circular motion in the simulator"
            >
              Load uniform run
            </Button>
            <span>m 2 kg · r 3 m · v 6 m/s · CCW · 10 s</span>
          </div>
        </article>

        <article
          className={`circular-mode circular-mode--nonuniform${activeMode === 'nonUniform' ? ' is-active' : ''}`}
          aria-labelledby="circular-mode-nonuniform-title"
        >
          <header className="circular-mode__head">
            <div>
              <p className="circular-mode__tag">Mode 02 · changing speed</p>
              <h3 id="circular-mode-nonuniform-title">Non-Uniform Circular Motion</h3>
            </div>
            {activeMode === 'nonUniform' ? <span className="circular-mode__badge">Active in simulator</span> : null}
          </header>
          <div className="circular-mode__visual">
            <NonUniformSketch />
          </div>
          <ul className="circular-mode__list">
            <li>The path is still a circle, but the tangential speed v changes as the object moves.</li>
            <li>Tangential acceleration a_t = dv/dt points along the tangent: the same way as v when speeding up, opposite to v when slowing down.</li>
            <li>Centripetal acceleration a_c = v² / r always points to the centre and changes magnitude with v².</li>
            <li>Total acceleration is the vector sum of the two perpendicular components: a_total = √(a_t² + a_c²).</li>
            <li>If a negative a_t slows the object to zero speed, it stops on the circle and stays at rest.</li>
          </ul>
          <div className="circular-mode__formulas" aria-label="Non-uniform circular motion equations">
            <span>a_t = dv/dt</span>
            <span>a_c = v² / r</span>
            <span>a_total = √(a_t² + a_c²)</span>
          </div>
          <div className="circular-mode__action">
            <Button
              variant={activeMode === 'nonUniform' ? 'secondary' : 'primary'}
              onClick={() => onLoad(NON_UNIFORM_CONFIG)}
              ariaLabel="Load and run non-uniform circular motion in the simulator"
            >
              Load non-uniform run
            </Button>
            <span>m 2 kg · r 3 m · v₀ 6 m/s · a_t +2 m/s² · CCW · 10 s</span>
          </div>
        </article>
      </div>

      <p className="comparison-report__note circular-modes__note">
        In the simulator, use the <strong>Motion type</strong> selector in the controls panel to
        switch between Uniform and Non-uniform at any time. In Non-uniform mode the tangential
        acceleration slider and two extra vectors (tangential acceleration and total acceleration)
        appear. The uniform button loads constant speed; the non-uniform button loads a speeding-up
        run with a_t = +2 m/s².
      </p>
    </div>
  );
}
