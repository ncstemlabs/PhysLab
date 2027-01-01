import { CalcStrip, type CalcLine } from '../../../components/ui/CalcStrip';
import { addendFixed, formatNumber, signedFixed } from '../../../lib/format';
import { FRICTION_GRAVITY, surfaceFor } from '../../../physics/friction';
import type { FrictionSimConfig } from './config';
import {
  frictionDescription,
  horizontalDirection,
  motionLabel,
  motionToneClass,
  slopeDirection,
  type DirectionInfo,
} from './labels';
import type { FrictionSimulation } from './useFrictionSimulation';

function Arrow({ direction }: { direction?: DirectionInfo }) {
  if (!direction || direction.arrow === '·') return null;
  return (
    <span className="readout__direction" aria-label={direction.word}>
      {direction.arrow}
    </span>
  );
}

interface StatProps {
  label: string;
  value: string;
  unit: string;
  direction?: DirectionInfo;
}

function Stat({ label, value, unit, direction }: StatProps) {
  return (
    <div className="readout">
      <span className="readout__label">{label}</span>
      <span className="readout__value">
        {value}
        <Arrow direction={direction} />
        {unit ? <span className="readout__unit">{unit}</span> : null}
      </span>
    </div>
  );
}

const UP: DirectionInfo = { arrow: '↑', word: 'up' };
const DOWN: DirectionInfo = { arrow: '↓', word: 'down' };
const OUT_OF_SLOPE: DirectionInfo = { arrow: '↖', word: 'out of the slope' };
const INTO_SLOPE: DirectionInfo = { arrow: '↘', word: 'into the slope' };
const DOWN_SLOPE: DirectionInfo = { arrow: '↙', word: 'down the slope' };

interface FrictionReadoutsProps {
  config: FrictionSimConfig;
  sim: FrictionSimulation;
}

export function FrictionReadouts({ config, sim }: FrictionReadoutsProps) {
  const { dynamics } = sim;
  const surface = surfaceFor(config.surface);
  const isIncline = dynamics.mode === 'incline';

  const dirFor = (value: number): DirectionInfo =>
    isIncline ? slopeDirection(value) : horizontalDirection(value);

  const motionText =
    sim.status === 'ready' && dynamics.motion === 'starting'
      ? isIncline
        ? 'Ready to slide down'
        : dynamics.direction > 0
          ? 'Ready to slide right'
          : 'Ready to slide left'
      : motionLabel(dynamics);

  const frictionType = dynamics.regime === 'static' ? 'Static friction' : 'Kinetic friction';

  const metaParts = [
    surface.name,
    `μs ${config.muS.toFixed(2)}`,
    `μk ${config.muK.toFixed(2)}`,
  ];
  if (isIncline && dynamics.mode === 'incline') {
    metaParts.push(`θ = ${dynamics.angleDeg.toFixed(1)}°`);
  }
  metaParts.push(`t = ${formatNumber(sim.time, 2)} s`);
  metaParts.push(`x = ${signedFixed(sim.position, 2)} m`);

  const lines: CalcLine[] = [];

  if (dynamics.mode === 'horizontal') {
    lines.push(
      {
        key: 'normal',
        label: 'Normal',
        color: '#6ee7a8',
        content: (
          <>
            <span className="calc-sym">N</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">m · g</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.mass.toFixed(2)}</span>
            <span className="calc-op">·</span>
            <span className="calc-num">{FRICTION_GRAVITY.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {formatNumber(dynamics.normal, 2)} N
            </strong>
          </>
        ),
      },
      {
        key: 'static-limit',
        label: 'Static limit',
        color: '#7aa7ff',
        content: (
          <>
            <span className="calc-sym">fs(max)</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">μs · N</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.muS.toFixed(2)}</span>
            <span className="calc-op">·</span>
            <span className="calc-num">{dynamics.normal.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {formatNumber(dynamics.maxStatic, 2)} N
            </strong>
          </>
        ),
      },
      {
        key: 'kinetic',
        label: 'Kinetic friction',
        color: '#ff7d7d',
        content: (
          <>
            <span className="calc-sym">fk</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">μk · N</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.muK.toFixed(2)}</span>
            <span className="calc-op">·</span>
            <span className="calc-num">{dynamics.normal.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {formatNumber(dynamics.kineticMagnitude, 2)} N
            </strong>
          </>
        ),
      },
      {
        key: 'net',
        label: 'Net force',
        color: '#3fe0cf',
        content: (
          <>
            <span className="calc-sym">ΣF</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">F + f</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{signedFixed(dynamics.appliedForce, 2)}</span>
            <span className="calc-op">+</span>
            <span className="calc-num">{addendFixed(dynamics.friction, 2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">{signedFixed(dynamics.net, 2)} N</strong>
          </>
        ),
      },
      {
        key: 'acceleration',
        label: 'Acceleration',
        color: '#4cc9f0',
        content: (
          <>
            <span className="calc-sym">a</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">ΣF / m</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{signedFixed(dynamics.net, 2)}</span>
            <span className="calc-op">/</span>
            <span className="calc-num">{dynamics.mass.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {signedFixed(dynamics.acceleration, 2)} m/s²
            </strong>
          </>
        ),
      },
    );
  } else {
    lines.push(
      {
        key: 'parallel',
        label: 'Parallel',
        color: '#f2b45f',
        content: (
          <>
            <span className="calc-sym">mg sin θ</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.mass.toFixed(2)}</span>
            <span className="calc-op">·</span>
            <span className="calc-num">{FRICTION_GRAVITY.toFixed(2)}</span>
            <span className="calc-op">· sin</span>
            <span className="calc-num">{dynamics.angleDeg.toFixed(1)}°</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {formatNumber(dynamics.parallel, 2)} N
            </strong>
          </>
        ),
      },
      {
        key: 'normal-incline',
        label: 'Normal',
        color: '#6ee7a8',
        content: (
          <>
            <span className="calc-sym">N</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">mg cos θ</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.mass.toFixed(2)}</span>
            <span className="calc-op">·</span>
            <span className="calc-num">{FRICTION_GRAVITY.toFixed(2)}</span>
            <span className="calc-op">· cos</span>
            <span className="calc-num">{dynamics.angleDeg.toFixed(1)}°</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {formatNumber(dynamics.normal, 2)} N
            </strong>
          </>
        ),
      },
      {
        key: 'static-limit-incline',
        label: 'Static limit',
        color: '#7aa7ff',
        content: (
          <>
            <span className="calc-sym">fs(max)</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">μs · N</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.muS.toFixed(2)}</span>
            <span className="calc-op">·</span>
            <span className="calc-num">{dynamics.normal.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {formatNumber(dynamics.maxStatic, 2)} N
            </strong>
          </>
        ),
      },
      {
        key: 'condition',
        label: 'Slip check',
        color: dynamics.staticConditionHolds ? '#7aa7ff' : '#f2b45f',
        content: (
          <>
            <span className="calc-sym">tan θ</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.tanTheta.toFixed(3)}</span>
            <span className="calc-op">{dynamics.staticConditionHolds ? '≤' : '>'}</span>
            <span className="calc-sym">μs</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.muS.toFixed(2)}</span>
            <span className="calc-op">→</span>
            <strong className="calc-num calc-result">
              {dynamics.staticConditionHolds ? 'static friction holds' : 'block slides down'}
            </strong>
          </>
        ),
      },
      {
        key: 'kinetic-incline',
        label: 'Kinetic friction',
        color: '#ff7d7d',
        content: (
          <>
            <span className="calc-sym">fk</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">μk · N</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{dynamics.muK.toFixed(2)}</span>
            <span className="calc-op">·</span>
            <span className="calc-num">{dynamics.normal.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {formatNumber(dynamics.kineticMagnitude, 2)} N
            </strong>
          </>
        ),
      },
      {
        key: 'net-incline',
        label: 'Net force',
        color: '#3fe0cf',
        content: (
          <>
            <span className="calc-sym">ΣF</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">−mg sin θ + f</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{signedFixed(dynamics.gravityParallel, 2)}</span>
            <span className="calc-op">+</span>
            <span className="calc-num">{addendFixed(dynamics.friction, 2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">{signedFixed(dynamics.net, 2)} N</strong>
          </>
        ),
      },
      {
        key: 'acceleration-incline',
        label: 'Acceleration',
        color: '#4cc9f0',
        content: (
          <>
            <span className="calc-sym">a</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">ΣF / m</span>
            <span className="calc-op">=</span>
            <span className="calc-num">{signedFixed(dynamics.net, 2)}</span>
            <span className="calc-op">/</span>
            <span className="calc-num">{dynamics.mass.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {signedFixed(dynamics.acceleration, 2)} m/s²
            </strong>
          </>
        ),
      },
    );
  }

  return (
    <div className="readouts readouts--friction">
      <div className="readouts__bar">
        <span className="readouts__bar-label">Motion state</span>
        <strong className={motionToneClass(dynamics)}>{motionText}</strong>
        <span className="readouts__bar-meta">{metaParts.join(' · ')}</span>
      </div>

      <Stat label="Mass" value={formatNumber(dynamics.mass, 1)} unit="kg" />
      <Stat
        label="Applied force"
        value={signedFixed(dynamics.appliedForce, 2)}
        unit="N"
        direction={isIncline ? undefined : horizontalDirection(dynamics.appliedForce)}
      />
      <Stat
        label="Friction force"
        value={signedFixed(dynamics.friction, 2)}
        unit="N"
        direction={dirFor(dynamics.friction)}
      />
      <Stat
        label="Normal force"
        value={formatNumber(dynamics.normal, 2)}
        unit="N"
        direction={isIncline ? OUT_OF_SLOPE : UP}
      />
      <Stat
        label="Net force"
        value={signedFixed(dynamics.net, 2)}
        unit="N"
        direction={dirFor(dynamics.net)}
      />
      <Stat
        label="Velocity"
        value={signedFixed(dynamics.velocity, 2)}
        unit="m/s"
        direction={dirFor(dynamics.velocity)}
      />
      <Stat
        label="Acceleration"
        value={signedFixed(dynamics.acceleration, 2)}
        unit="m/s²"
        direction={dirFor(dynamics.acceleration)}
      />
      <Stat
        label="Static friction limit"
        value={formatNumber(dynamics.maxStatic, 2)}
        unit="N"
      />
      <Stat
        label="Kinetic friction"
        value={formatNumber(dynamics.kineticMagnitude, 2)}
        unit="N"
      />
      <div className={`readout readout--friction-type readout--${dynamics.regime}`}>
        <span className="readout__label">Current friction type</span>
        <span className="readout__value readout__value--type">
          <span className={`phase-pill phase-pill--${dynamics.regime}`}>{frictionType}</span>
        </span>
      </div>

      {dynamics.mode === 'incline' ? (
        <>
          <Stat
            label="Weight"
            value={formatNumber(dynamics.weight, 2)}
            unit="N"
            direction={DOWN}
          />
          <Stat
            label="Parallel component"
            value={formatNumber(dynamics.parallel, 2)}
            unit="N"
            direction={DOWN_SLOPE}
          />
          <Stat
            label="Perpendicular component"
            value={formatNumber(dynamics.perpendicular, 2)}
            unit="N"
            direction={INTO_SLOPE}
          />
          <Stat
            label="Critical angle"
            value={formatNumber(dynamics.criticalAngleDeg, 2)}
            unit="°"
          />
        </>
      ) : null}

      <CalcStrip
        title="Live substitution"
        hint="Signed values · right is positive on the flat, up-slope is positive on the ramp"
        lines={lines}
      />

      <p className="sr-only" role="status">
        {motionText}. {frictionType}. {frictionDescription(dynamics)}
      </p>
    </div>
  );
}
