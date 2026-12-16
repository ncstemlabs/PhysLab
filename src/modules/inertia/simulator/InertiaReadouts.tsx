import { CalcStrip, type CalcLine } from '../../../components/ui/CalcStrip';
import { addendFixed, formatNumber, signedFixed } from '../../../lib/format';
import type { MotionState } from '../../../physics/inertia';
import type { InertiaSimulation, SimulatedCart } from './useInertiaSimulation';

const MOTION_LABEL: Record<MotionState, string> = {
  'at-rest': 'At rest',
  'constant-velocity': 'Constant velocity',
  accelerating: 'Accelerating',
  decelerating: 'Decelerating',
};

function direction(value: number): 'right' | 'left' | null {
  if (Math.abs(value) < 0.005) return null;
  return value > 0 ? 'right' : 'left';
}

function Arrow({ value }: { value: number }) {
  const side = direction(value);
  if (!side) return null;
  return (
    <span className="readout__direction" aria-label={side === 'right' ? 'to the right' : 'to the left'}>
      {side === 'right' ? '→' : '←'}
    </span>
  );
}

/** ΣF = F + f and a = ΣF/m with the live numbers filled in. */
function equationLine(cart: SimulatedCart, showLabel: boolean): CalcLine {
  const { forces } = cart;
  return {
    key: cart.id,
    label: showLabel ? cart.label : undefined,
    color: cart.color,
    content: (
      <>
        <span className="calc-sym calc-sym--net">ΣF</span>
        <span className="calc-op">=</span>
        <span className="calc-sym calc-sym--force">F</span>
        <span className="calc-op">+</span>
        <span className="calc-sym calc-sym--friction">f</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{signedFixed(forces.appliedForce)}</span>
        <span className="calc-op">+</span>
        <span className="calc-num">{addendFixed(forces.frictionForce)}</span>
        <span className="calc-op">≈</span>
        <strong className="calc-num calc-result">{signedFixed(forces.netForce)} N</strong>
        <span className="calc-sep" aria-hidden="true" />
        <span className="calc-sym calc-sym--accel">a</span>
        <span className="calc-op">=</span>
        <span className="calc-sym calc-sym--net">ΣF</span>
        <span className="calc-op">/</span>
        <span className="calc-sym">m</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{signedFixed(forces.netForce)}</span>
        <span className="calc-op">/</span>
        <span className="calc-num">{cart.mass.toFixed(2)}</span>
        <span className="calc-op">≈</span>
        <strong className="calc-num calc-result">{signedFixed(forces.acceleration)} m/s²</strong>
      </>
    ),
  };
}

const CALC_HINT = 'Right is positive · rounded to 2 decimals';

export function InertiaReadouts({ sim }: { sim: InertiaSimulation }) {
  const primary = sim.carts[0];
  if (!primary) return null;

  if (sim.carts.length > 1) {
    return (
      <div className="readouts readouts--comparison">
        <div className="readouts__bar">
          <span className="readouts__bar-label">Elapsed time</span>
          <strong className="readouts__bar-value">{formatNumber(sim.time, 2)} s</strong>
          <span className="readouts__bar-meta">
            Normal force N = mg · largest friction μN
          </span>
        </div>
        <div className="readouts__cards">
          {sim.carts.map((cart) => (
            <CartCard key={cart.id} cart={cart} />
          ))}
        </div>
        <CalcStrip hint={CALC_HINT} lines={sim.carts.map((cart) => equationLine(cart, true))} />
      </div>
    );
  }

  const { state, forces } = primary;
  return (
    <div className="readouts">
      <div className="readouts__bar">
        <span className="readouts__bar-label">Motion</span>
        <strong className={`motion-pill motion-pill--${primary.motion}`}>
          {MOTION_LABEL[primary.motion]}
        </strong>
        <span className="readouts__bar-meta">
          N = {formatNumber(forces.normalForce, 2)} N · largest friction μN ={' '}
          {formatNumber(forces.maxFriction, 2)} N
        </span>
      </div>
      <Stat label="Elapsed time" value={formatNumber(sim.time, 2)} unit="s" />
      <Stat label="Position" value={formatNumber(state.position, 2)} unit="m" />
      <Stat label="Velocity" value={formatNumber(state.velocity, 2)} unit="m/s" arrow={state.velocity} />
      <Stat
        label="Acceleration"
        value={formatNumber(forces.acceleration, 2)}
        unit="m/s²"
        arrow={forces.acceleration}
      />
      <Stat
        label="Net force, ΣF"
        value={formatNumber(forces.netForce, 2)}
        unit="N"
        arrow={forces.netForce}
      />
      <Stat
        label="Friction force"
        value={formatNumber(forces.frictionForce, 2)}
        unit="N"
        arrow={forces.frictionForce}
      />
      <Stat label="Mass" value={formatNumber(primary.mass, 1)} unit="kg" />
      <CalcStrip hint={CALC_HINT} lines={[equationLine(primary, false)]} />
    </div>
  );
}

function CartCard({ cart }: { cart: SimulatedCart }) {
  const { state, forces } = cart;
  return (
    <div className="readout-card" style={{ borderColor: cart.color }}>
      <div className="readout-card__head">
        <span className="readout-card__dot" style={{ background: cart.color }} />
        <h3>{cart.label}</h3>
        <span className="readout-card__mass">{formatNumber(cart.mass, 1)} kg</span>
      </div>
      <div className={`motion-pill motion-pill--${cart.motion}`}>{MOTION_LABEL[cart.motion]}</div>
      <dl className="readout-card__rows">
        <div>
          <dt>Position</dt>
          <dd>
            {formatNumber(state.position, 2)} <span>m</span>
          </dd>
        </div>
        <div>
          <dt>Velocity</dt>
          <dd>
            {formatNumber(state.velocity, 2)} <span>m/s</span> <Arrow value={state.velocity} />
          </dd>
        </div>
        <div>
          <dt>Acceleration</dt>
          <dd>
            {formatNumber(forces.acceleration, 2)} <span>m/s²</span> <Arrow value={forces.acceleration} />
          </dd>
        </div>
        <div>
          <dt>Net force</dt>
          <dd>
            {formatNumber(forces.netForce, 2)} <span>N</span> <Arrow value={forces.netForce} />
          </dd>
        </div>
        <div>
          <dt>Friction force</dt>
          <dd>
            {formatNumber(forces.frictionForce, 2)} <span>N</span> <Arrow value={forces.frictionForce} />
          </dd>
        </div>
      </dl>
    </div>
  );
}

interface StatProps {
  label: string;
  value: string;
  unit: string;
  arrow?: number;
}

function Stat({ label, value, unit, arrow = 0 }: StatProps) {
  return (
    <div className="readout">
      <span className="readout__label">{label}</span>
      <span className="readout__value">
        {value}
        <Arrow value={arrow} />
        <span className="readout__unit">{unit}</span>
      </span>
    </div>
  );
}
