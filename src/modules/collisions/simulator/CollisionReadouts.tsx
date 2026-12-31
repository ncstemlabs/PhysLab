import { CalcStrip, type CalcLine } from '../../../components/ui/CalcStrip';
import { addendFixed, formatNumber, signedFixed } from '../../../lib/format';
import type { CollisionObjectConfig, ObjectId } from './config';
import { OBJECT_SHAPE_LABEL } from './config';
import type { CollisionSimulation } from './useCollisionSimulation';

function Arrow({ value }: { value: number }) {
  if (Math.abs(value) < 0.005) return null;
  const right = value > 0;
  return (
    <span className="readout__direction" aria-label={right ? 'to the right' : 'to the left'}>
      {right ? '→' : '←'}
    </span>
  );
}

function directionWord(value: number): string {
  if (Math.abs(value) < 0.005) return 'at rest';
  return value > 0 ? 'to the right' : 'to the left';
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
        {unit ? <span className="readout__unit">{unit}</span> : null}
      </span>
    </div>
  );
}

interface ObjectCardProps {
  id: ObjectId;
  color: string;
  shape: keyof typeof OBJECT_SHAPE_LABEL;
  mass: number;
  position: number;
  velocity: number;
  momentum: number;
  energy: number;
}

function ObjectCard({ id, color, shape, mass, position, velocity, momentum, energy }: ObjectCardProps) {
  return (
    <div className="readout-card" style={{ borderColor: color }}>
      <div className="readout-card__head">
        <span className="readout-card__dot" style={{ background: color }} aria-hidden="true" />
        <h3>Object {id}</h3>
        <span className="readout-card__mass">{OBJECT_SHAPE_LABEL[shape]} · {formatNumber(mass, 1)} kg</span>
      </div>
      <dl className="readout-card__rows">
        <div>
          <dt>Mass</dt>
          <dd>{formatNumber(mass, 1)} <span>kg</span></dd>
        </div>
        <div>
          <dt>Position</dt>
          <dd>{formatNumber(position, 2)} <span>m</span></dd>
        </div>
        <div>
          <dt>Velocity</dt>
          <dd>{formatNumber(velocity, 2)} <span>m/s</span> <Arrow value={velocity} /></dd>
        </div>
        <div>
          <dt>Momentum</dt>
          <dd>{formatNumber(momentum, 2)} <span>kg·m/s</span> <Arrow value={momentum} /></dd>
        </div>
        <div>
          <dt>Kinetic energy</dt>
          <dd>{formatNumber(energy, 2)} <span>J</span></dd>
        </div>
      </dl>
    </div>
  );
}

function phaseOf(sim: CollisionSimulation): { label: string; tone: 'before' | 'after' | 'none' } {
  if (sim.snapshot.collided) {
    return {
      label: sim.status === 'complete' ? 'Complete · after impact' : 'After impact',
      tone: 'after',
    };
  }
  if (sim.scenario.willCollide) return { label: 'Before impact', tone: 'before' };
  return {
    label: sim.status === 'complete' ? 'Complete · no collision' : 'No collision predicted',
    tone: 'none',
  };
}

interface CollisionReadoutsProps {
  sim: CollisionSimulation;
  a: CollisionObjectConfig;
  b: CollisionObjectConfig;
}

export function CollisionReadouts({ sim, a, b }: CollisionReadoutsProps) {
  const { scenario, snapshot } = sim;
  const phase = phaseOf(sim);
  const e = scenario.restitution;
  const momentumError = Math.abs(snapshot.totalMomentum - scenario.before.totalMomentum);
  const energyChange = snapshot.totalKineticEnergy - scenario.before.totalKineticEnergy;
  const impactText =
    scenario.willCollide && scenario.impactTime !== null
      ? `Impact at t = ${formatNumber(scenario.impactTime, 2)} s`
      : 'Objects never meet';

  const momentumLine: CalcLine = {
    key: 'momentum',
    label: 'Momentum',
    color: '#f2b45f',
    content: (
      <>
        <span className="calc-sym">p</span>
        <span className="calc-op">=</span>
        <span className="calc-sym">m₁v₁</span>
        <span className="calc-op">+</span>
        <span className="calc-sym">m₂v₂</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{scenario.params.massA.toFixed(2)}</span>
        <span className="calc-op">·</span>
        <span className="calc-num">{addendFixed(snapshot.velocityA)}</span>
        <span className="calc-op">+</span>
        <span className="calc-num">{scenario.params.massB.toFixed(2)}</span>
        <span className="calc-op">·</span>
        <span className="calc-num">{addendFixed(snapshot.velocityB)}</span>
        <span className="calc-op">≈</span>
        <strong className="calc-num calc-result">{signedFixed(snapshot.totalMomentum)} kg·m/s</strong>
      </>
    ),
  };

  const energyLine: CalcLine = {
    key: 'energy',
    label: 'Energy',
    color: '#3fe0cf',
    content: (
      <>
        <span className="calc-sym">KE</span>
        <span className="calc-op">=</span>
        <span className="calc-sym">½m₁v₁²</span>
        <span className="calc-op">+</span>
        <span className="calc-sym">½m₂v₂²</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{formatNumber(snapshot.kineticEnergyA, 2)}</span>
        <span className="calc-op">+</span>
        <span className="calc-num">{formatNumber(snapshot.kineticEnergyB, 2)}</span>
        <span className="calc-op">≈</span>
        <strong className="calc-num calc-result">{formatNumber(snapshot.totalKineticEnergy, 2)} J</strong>
      </>
    ),
  };

  return (
    <div className="readouts readouts--collisions">
      <div className="readouts__bar">
        <span className="readouts__bar-label">Collision status</span>
        <strong className={`phase-pill phase-pill--${phase.tone}`}>{phase.label}</strong>
        <span className="readouts__bar-meta">
          Elapsed {formatNumber(sim.time, 2)} s of {formatNumber(scenario.endTime, 2)} s · {impactText} · e ={' '}
          {e.toFixed(2)}
        </span>
      </div>

      <div className="readouts__cards">
        <ObjectCard
          id="A"
          color={a.color}
          shape={a.shape}
          mass={scenario.params.massA}
          position={snapshot.xA}
          velocity={snapshot.velocityA}
          momentum={snapshot.momentumA}
          energy={snapshot.kineticEnergyA}
        />
        <ObjectCard
          id="B"
          color={b.color}
          shape={b.shape}
          mass={scenario.params.massB}
          position={snapshot.xB}
          velocity={snapshot.velocityB}
          momentum={snapshot.momentumB}
          energy={snapshot.kineticEnergyB}
        />
      </div>

      <Stat label="Total momentum" value={formatNumber(snapshot.totalMomentum, 2)} unit="kg·m/s" />
      <Stat label="Total kinetic energy" value={formatNumber(snapshot.totalKineticEnergy, 2)} unit="J" />
      <Stat label="Coefficient of restitution" value={e.toFixed(2)} unit="e" />
      <Stat label="Momentum error" value={formatNumber(momentumError, 2)} unit="kg·m/s" />
      <Stat
        label="Kinetic energy change"
        value={signedFixed(energyChange, 2)}
        unit="J"
      />

      <CalcStrip title="Live substitution" hint="Live values · right is positive" lines={[momentumLine, energyLine]} />

      <p className="sr-only" role="status">
        {phase.label}. Object A is {directionWord(snapshot.velocityA)}. Object B is{' '}
        {directionWord(snapshot.velocityB)}.
      </p>
    </div>
  );
}
