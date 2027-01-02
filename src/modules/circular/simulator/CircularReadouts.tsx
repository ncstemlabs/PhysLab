import { CalcStrip, type CalcLine } from '../../../components/ui/CalcStrip';
import { formatNumber, signedFixed } from '../../../lib/format';
import { centripetalAcceleration as centripetalAccelerationOf, type CircularState } from '../../../physics/circular';
import type { CircularSimConfig } from './config';
import {
  DIRECTION_GLYPH,
  DIRECTION_LABEL,
  PHASE_LABEL,
  angleText,
  optionalFixed,
} from './labels';
import type { CircularSimulation, SimulatedCircularObject } from './useCircularSimulation';

const CALC_HINT = 'CCW +, CW − · rounded to 2 decimals';

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="readout">
      <span className="readout__label">{label}</span>
      <span className="readout__value">
        {value}
        {unit ? <span className="readout__unit">{unit}</span> : null}
      </span>
    </div>
  );
}

function phaseClass(state: CircularState): string {
  return `phase-pill phase-pill--${state.phase === 'uniform' ? 'uniform' : state.phase}`;
}

/** Equations with live numbers for one object. */
function singleCalcLines(object: SimulatedCircularObject, nonUniform: boolean): CalcLine[] {
  const { state } = object;
  const { mass, radius, speed, angularVelocity, angularSpeed, period, frequency } = state;
  const signSymbol = state.directionSign > 0 ? '+' : '−';
  const lines: CalcLine[] = [
    {
      key: 'angular-velocity',
      label: 'Angular velocity',
      color: object.meta.color,
      content: (
        <>
          <span className="calc-sym">ω</span>
          <span className="calc-op">=</span>
          <span className="calc-sym">Δθ / Δt = ±v / r</span>
          <span className="calc-op">=</span>
          <span className="calc-op">{signSymbol}</span>
          <span className="calc-num">{speed.toFixed(2)}</span>
          <span className="calc-op">/</span>
          <span className="calc-num">{radius.toFixed(2)}</span>
          <span className="calc-op">=</span>
          <strong className="calc-num calc-result">{signedFixed(angularVelocity, 2)} rad/s</strong>
        </>
      ),
    },
    {
      key: 'period',
      label: 'Period',
      color: '#7aa7ff',
      content:
        period === null ? (
          <>
            <span className="calc-sym">T</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">2πr / v</span>
            <span className="calc-op">→</span>
            <strong className="calc-num calc-result">— (at rest)</strong>
          </>
        ) : (
          <>
            <span className="calc-sym">T</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">2πr / v = 2π / |ω|</span>
            <span className="calc-op">=</span>
            <span className="calc-num">2π · {radius.toFixed(2)}</span>
            <span className="calc-op">/</span>
            <span className="calc-num">{speed.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">{period.toFixed(2)} s</strong>
          </>
        ),
    },
    {
      key: 'frequency',
      label: 'Frequency',
      color: '#b48cff',
      content:
        frequency === null ? (
          <>
            <span className="calc-sym">f</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">1 / T</span>
            <span className="calc-op">→</span>
            <strong className="calc-num calc-result">— (at rest)</strong>
          </>
        ) : (
          <>
            <span className="calc-sym">f</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">1 / T</span>
            <span className="calc-op">=</span>
            <span className="calc-num">1</span>
            <span className="calc-op">/</span>
            <span className="calc-num">{period === null ? '—' : period.toFixed(2)}</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">{frequency.toFixed(2)} Hz</strong>
          </>
        ),
    },
    {
      key: 'centripetal-acceleration',
      label: 'Centripetal a',
      color: '#ff8b9e',
      content: (
        <>
          <span className="calc-sym">a_c</span>
          <span className="calc-op">=</span>
          <span className="calc-sym">v² / r</span>
          <span className="calc-op">=</span>
          <span className="calc-num">({speed.toFixed(2)})²</span>
          <span className="calc-op">/</span>
          <span className="calc-num">{radius.toFixed(2)}</span>
          <span className="calc-op">=</span>
          <strong className="calc-num calc-result">
            {state.centripetalAcceleration.toFixed(2)} m/s²
          </strong>
          <span className="calc-sep" aria-hidden="true" />
          <span className="calc-sym">rω²</span>
          <span className="calc-op">=</span>
          <span className="calc-num">{radius.toFixed(2)}</span>
          <span className="calc-op">·</span>
          <span className="calc-num">({angularSpeed.toFixed(2)})²</span>
          <span className="calc-op">=</span>
          <strong className="calc-num calc-result">
            {centripetalAccelerationOf(speed, radius).toFixed(2)} m/s²
          </strong>
        </>
      ),
    },
    {
      key: 'centripetal-force',
      label: 'Centripetal force',
      color: '#b58cff',
      content: (
        <>
          <span className="calc-sym">F_c</span>
          <span className="calc-op">=</span>
          <span className="calc-sym">m a_c = m v² / r</span>
          <span className="calc-op">=</span>
          <span className="calc-num">{mass.toFixed(2)}</span>
          <span className="calc-op">·</span>
          <span className="calc-num">{state.centripetalAcceleration.toFixed(2)}</span>
          <span className="calc-op">=</span>
          <strong className="calc-num calc-result">{state.centripetalForce.toFixed(2)} N</strong>
        </>
      ),
    },
  ];

  if (nonUniform) {
    const aT = state.tangentialAcceleration;
    lines.push({
      key: 'total-acceleration',
      label: 'Total acceleration',
      color: '#8ee08a',
      content: (
        <>
          <span className="calc-sym">a_t</span>
          <span className="calc-op">=</span>
          <span className="calc-sym">dv / dt</span>
          <span className="calc-op">=</span>
          <span className="calc-num">{signedFixed(aT, 2)} m/s²</span>
          <span className="calc-sep" aria-hidden="true" />
          <span className="calc-sym">a_total</span>
          <span className="calc-op">=</span>
          <span className="calc-sym">√(a_t² + a_c²)</span>
          <span className="calc-op">=</span>
          <span className="calc-num">√(({signedFixed(aT, 2)})² + ({state.centripetalAcceleration.toFixed(2)})²)</span>
          <span className="calc-op">=</span>
          <strong className="calc-num calc-result">{state.totalAcceleration.toFixed(2)} m/s²</strong>
        </>
      ),
    });
  }

  return lines;
}

function objectCalcLine(object: SimulatedCircularObject, nonUniform: boolean): CalcLine {
  const { state, meta } = object;
  const { radius, speed, angularVelocity, period, frequency, mass } = state;
  return {
    key: `circular-${object.id}`,
    label: meta.label,
    color: meta.color,
    content: (
      <>
        <span className="calc-sym">ω = v/r</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{speed.toFixed(2)}</span>
        <span className="calc-op">/</span>
        <span className="calc-num">{radius.toFixed(2)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{signedFixed(angularVelocity, 2)} rad/s</strong>
        <span className="calc-sep" aria-hidden="true" />
        <span className="calc-sym">T</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">
          {period === null ? '—' : `${period.toFixed(2)} s`}
        </strong>
        <span className="calc-op">·</span>
        <span className="calc-sym">f</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">
          {frequency === null ? '—' : `${frequency.toFixed(2)} Hz`}
        </strong>
        <span className="calc-sep" aria-hidden="true" />
        <span className="calc-sym">a_c = v²/r</span>
        <span className="calc-op">=</span>
        <span className="calc-num">({speed.toFixed(2)})²</span>
        <span className="calc-op">/</span>
        <span className="calc-num">{radius.toFixed(2)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">
          {state.centripetalAcceleration.toFixed(2)} m/s²
        </strong>
        <span className="calc-sep" aria-hidden="true" />
        <span className="calc-sym">F_c = m a_c</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{mass.toFixed(2)}</span>
        <span className="calc-op">·</span>
        <span className="calc-num">{state.centripetalAcceleration.toFixed(2)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{state.centripetalForce.toFixed(2)} N</strong>
        {nonUniform ? (
          <>
            <span className="calc-sep" aria-hidden="true" />
            <span className="calc-sym">a_total = √(a_t² + a_c²)</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">
              {state.totalAcceleration.toFixed(2)} m/s²
            </strong>
          </>
        ) : null}
      </>
    ),
  };
}

function CircularCard({
  object,
  nonUniform,
}: {
  object: SimulatedCircularObject;
  nonUniform: boolean;
}) {
  const { state, meta } = object;
  const rows: { label: string; value: string; unit: string }[] = [
    { label: 'Mass', value: formatNumber(state.mass, 2), unit: 'kg' },
    { label: 'Radius', value: formatNumber(state.radius, 2), unit: 'm' },
    { label: 'Tangential speed', value: formatNumber(state.speed, 2), unit: 'm/s' },
    { label: 'Angular velocity', value: signedFixed(state.angularVelocity, 2), unit: 'rad/s' },
    { label: 'Centripetal acceleration', value: formatNumber(state.centripetalAcceleration, 2), unit: 'm/s²' },
    { label: 'Centripetal force', value: formatNumber(state.centripetalForce, 2), unit: 'N' },
    { label: 'Period', value: optionalFixed(state.period, 2), unit: 's' },
    { label: 'Frequency', value: optionalFixed(state.frequency, 2), unit: 'Hz' },
  ];
  if (nonUniform) {
    rows.push(
      { label: 'Tangential acceleration', value: signedFixed(state.tangentialAcceleration, 2), unit: 'm/s²' },
      { label: 'Total acceleration', value: formatNumber(state.totalAcceleration, 2), unit: 'm/s²' },
    );
  }

  return (
    <div className="readout-card circular-card" style={{ borderColor: meta.color }}>
      <div className="readout-card__head">
        <span className="readout-card__dot" style={{ background: meta.color }} aria-hidden="true" />
        <h3>{meta.label}</h3>
        <span className="readout-card__mass">m = {formatNumber(state.mass, 2)} kg</span>
      </div>
      <div className="circular-card__status">
        <span className={phaseClass(state)}>{PHASE_LABEL[state.phase]}</span>
        <span className="circular-card__direction">
          {DIRECTION_GLYPH[state.direction]} {DIRECTION_LABEL[state.direction]}
        </span>
      </div>
      <dl className="readout-card__rows circular-card__rows">
        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>
              {row.value}
              {row.unit ? <span> {row.unit}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function CompareRow({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>{a}</td>
      <td>{b}</td>
    </tr>
  );
}

export function CircularReadouts({ config, sim }: { config: CircularSimConfig; sim: CircularSimulation }) {
  const primary = sim.objects[0];
  if (!primary) return null;
  const nonUniform = config.motionMode === 'nonUniform';

  if (sim.objects.length > 1) {
    const objectA = sim.objects[0];
    const objectB = sim.objects[1] ?? sim.objects[0];
    const stateA = objectA.state;
    const stateB = objectB.state;
    const calcLines = [objectCalcLine(objectA, nonUniform), objectCalcLine(objectB, nonUniform)];

    return (
      <div className="readouts readouts--comparison readouts--circular">
        <div className="readouts__bar">
          <span className="readouts__bar-label">Elapsed time</span>
          <strong className="readouts__bar-value">{formatNumber(sim.time, 2)} s</strong>
          <span className="readouts__bar-meta">
            Comparison mode · two independent circular paths · live at t = {formatNumber(sim.time, 2)} s
          </span>
        </div>

        <div className="readouts__cards">
          <CircularCard object={objectA} nonUniform={nonUniform} />
          <CircularCard object={objectB} nonUniform={nonUniform} />
        </div>

        <div className="table-scroll">
          <table className="compare-table circular-compare-table">
            <caption>Live measurements at t = {formatNumber(sim.time, 2)} s</caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col">Object A</th>
                <th scope="col">Object B</th>
              </tr>
            </thead>
            <tbody>
              <CompareRow
                label="Rotation direction"
                a={`${DIRECTION_LABEL[stateA.direction]} ${DIRECTION_GLYPH[stateA.direction]}`}
                b={`${DIRECTION_LABEL[stateB.direction]} ${DIRECTION_GLYPH[stateB.direction]}`}
              />
              <CompareRow label="Mass (kg)" a={formatNumber(stateA.mass, 2)} b={formatNumber(stateB.mass, 2)} />
              <CompareRow label="Radius (m)" a={formatNumber(stateA.radius, 2)} b={formatNumber(stateB.radius, 2)} />
              <CompareRow
                label="Tangential speed (m/s)"
                a={formatNumber(stateA.speed, 2)}
                b={formatNumber(stateB.speed, 2)}
              />
              <CompareRow
                label="Angular velocity, ω (rad/s)"
                a={signedFixed(stateA.angularVelocity, 2)}
                b={signedFixed(stateB.angularVelocity, 2)}
              />
              <CompareRow
                label="Angular displacement, θ (rad)"
                a={signedFixed(stateA.angularDisplacement, 2)}
                b={signedFixed(stateB.angularDisplacement, 2)}
              />
              <CompareRow
                label="Angular displacement (°)"
                a={signedFixed(stateA.angularDisplacementDegrees, 1)}
                b={signedFixed(stateB.angularDisplacementDegrees, 1)}
              />
              <CompareRow
                label="Period, T (s)"
                a={optionalFixed(stateA.period, 2)}
                b={optionalFixed(stateB.period, 2)}
              />
              <CompareRow
                label="Frequency, f (Hz)"
                a={optionalFixed(stateA.frequency, 2)}
                b={optionalFixed(stateB.frequency, 2)}
              />
              <CompareRow
                label="Centripetal acceleration (m/s²)"
                a={formatNumber(stateA.centripetalAcceleration, 2)}
                b={formatNumber(stateB.centripetalAcceleration, 2)}
              />
              <CompareRow
                label="Centripetal force (N)"
                a={formatNumber(stateA.centripetalForce, 2)}
                b={formatNumber(stateB.centripetalForce, 2)}
              />
              <CompareRow
                label="Completed revolutions (rev)"
                a={formatNumber(stateA.completedRevolutions, 0)}
                b={formatNumber(stateB.completedRevolutions, 0)}
              />
              {nonUniform ? (
                <>
                  <CompareRow
                    label="Tangential acceleration, a_t (m/s²)"
                    a={signedFixed(stateA.tangentialAcceleration, 2)}
                    b={signedFixed(stateB.tangentialAcceleration, 2)}
                  />
                  <CompareRow
                    label="Total acceleration (m/s²)"
                    a={formatNumber(stateA.totalAcceleration, 2)}
                    b={formatNumber(stateB.totalAcceleration, 2)}
                  />
                </>
              ) : null}
            </tbody>
          </table>
        </div>

        <CalcStrip title="Live substitution" hint={CALC_HINT} lines={calcLines} />

        <p className="sr-only">
          At t = {formatNumber(sim.time, 2)} seconds, {'Object A'} has tangential speed{' '}
          {formatNumber(stateA.speed, 2)} metres per second, angular velocity{' '}
          {signedFixed(stateA.angularVelocity, 2)} radians per second and centripetal force{' '}
          {formatNumber(stateA.centripetalForce, 2)} newtons. Object B has tangential speed{' '}
          {formatNumber(stateB.speed, 2)} metres per second, angular velocity{' '}
          {signedFixed(stateB.angularVelocity, 2)} radians per second and centripetal force{' '}
          {formatNumber(stateB.centripetalForce, 2)} newtons.
        </p>
      </div>
    );
  }

  const { state, meta } = primary;
  const metaParts = [
    `θ = ${angleText(state.angularDisplacement, state.angularDisplacementDegrees)}`,
    `${formatNumber(state.completedRevolutions, 0)} complete rev`,
  ];

  return (
    <div className="readouts readouts--circular">
      <div className="readouts__bar">
        <span className="readouts__bar-label">Elapsed time</span>
        <strong className="readouts__bar-value">{formatNumber(state.t, 2)} s</strong>
        <span className={phaseClass(state)}>{PHASE_LABEL[state.phase]}</span>
        <span className="readouts__bar-meta">{metaParts.join(' · ')}</span>
      </div>

      <Stat label="Mass, m" value={formatNumber(state.mass, 2)} unit="kg" />
      <Stat label="Radius, r" value={formatNumber(state.radius, 2)} unit="m" />
      <Stat label="Tangential speed, v" value={formatNumber(state.speed, 2)} unit="m/s" />
      <Stat label="Angular velocity, ω" value={signedFixed(state.angularVelocity, 2)} unit="rad/s" />
      <Stat label="Angular displacement, θ" value={signedFixed(state.angularDisplacement, 2)} unit="rad" />
      <Stat
        label="Angular displacement, degrees"
        value={signedFixed(state.angularDisplacementDegrees, 1)}
        unit="°"
      />
      <Stat label="Period, T" value={optionalFixed(state.period, 2)} unit="s" />
      <Stat label="Frequency, f" value={optionalFixed(state.frequency, 2)} unit="Hz" />
      <Stat
        label="Centripetal acceleration, a_c"
        value={formatNumber(state.centripetalAcceleration, 2)}
        unit="m/s²"
      />
      <Stat label="Centripetal force, F_c" value={formatNumber(state.centripetalForce, 2)} unit="N" />
      <Stat label="Completed revolutions" value={formatNumber(state.completedRevolutions, 0)} unit="rev" />
      {nonUniform ? (
        <>
          <Stat
            label="Tangential acceleration, a_t"
            value={signedFixed(state.tangentialAcceleration, 2)}
            unit="m/s²"
          />
          <Stat
            label="Total acceleration, a_total"
            value={formatNumber(state.totalAcceleration, 2)}
            unit="m/s²"
          />
        </>
      ) : null}

      <CalcStrip title="Live substitution" hint={CALC_HINT} lines={singleCalcLines(primary, nonUniform)} />

      <p className="sr-only">
        {PHASE_LABEL[state.phase]}. {meta.label} orbits with radius {formatNumber(state.radius, 2)}{' '}
        metres and tangential speed {formatNumber(state.speed, 2)} metres per second. Angular
        displacement {angleText(state.angularDisplacement, state.angularDisplacementDegrees)}.
        Centripetal acceleration {formatNumber(state.centripetalAcceleration, 2)} metres per second
        squared. Centripetal force {formatNumber(state.centripetalForce, 2)} newtons.
      </p>
    </div>
  );
}
