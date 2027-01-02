import { useMemo } from 'react';
import { CalcStrip, type CalcLine } from '../../../components/ui/CalcStrip';
import { addendFixed, formatNumber, signedFixed } from '../../../lib/format';
import {
  analyzeMeeting,
  directionChange,
  positionAt,
  reversalTime,
  timeToReachPosition,
} from '../../../physics/motion';
import type { MotionSimConfig } from './config';
import {
  PHASE_LABEL,
  directionInfo,
  meetingSentence,
  signedOrDash,
  type DirectionInfo,
} from './labels';
import type { MotionSimulation, SimulatedMotionObject } from './useMotionSimulation';

function Arrow({ direction }: { direction?: DirectionInfo | null }) {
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
  direction?: DirectionInfo | null;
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

function directionFor(value: number): DirectionInfo | null {
  return Math.abs(value) < 0.005 ? null : directionInfo(value);
}

const CALC_HINT = 'Right is positive · rounded to 2 decimals';

/** Equations with live numbers for one object. */
function singleCalcLines(object: SimulatedMotionObject): CalcLine[] {
  const { params, state } = object;
  const { t, x, v, a, displacement, distance, averageVelocity, averageSpeed } = state;
  const lines: CalcLine[] = [
    {
      key: 'position',
      label: 'Position',
      color: object.meta.color,
      content: (
        <>
          <span className="calc-sym">x(t)</span>
          <span className="calc-op">=</span>
          <span className="calc-sym">x₀ + v₀t + ½at²</span>
          <span className="calc-op">=</span>
          <span className="calc-num">{signedFixed(params.initialPosition)}</span>
          <span className="calc-op">+</span>
          <span className="calc-num">{signedFixed(params.initialVelocity)}</span>
          <span className="calc-op">·</span>
          <span className="calc-num">{t.toFixed(2)}</span>
          <span className="calc-op">+ ½·</span>
          <span className="calc-num">({signedFixed(a)})</span>
          <span className="calc-op">·</span>
          <span className="calc-num">({t.toFixed(2)})²</span>
          <span className="calc-op">=</span>
          <strong className="calc-num calc-result">{signedFixed(x)} m</strong>
        </>
      ),
    },
    {
      key: 'velocity',
      label: 'Velocity',
      color: '#3fe0cf',
      content: (
        <>
          <span className="calc-sym">v(t)</span>
          <span className="calc-op">=</span>
          <span className="calc-sym">v₀ + a·t</span>
          <span className="calc-op">=</span>
          <span className="calc-num">{signedFixed(params.initialVelocity)}</span>
          <span className="calc-op">+</span>
          <span className="calc-num">{addendFixed(a)}</span>
          <span className="calc-op">·</span>
          <span className="calc-num">{t.toFixed(2)}</span>
          <span className="calc-op">=</span>
          <strong className="calc-num calc-result">{signedFixed(v)} m/s</strong>
        </>
      ),
    },
    {
      key: 'displacement',
      label: 'Displacement',
      color: '#7aa7ff',
      content: (
        <>
          <span className="calc-sym">Δx</span>
          <span className="calc-op">=</span>
          <span className="calc-sym">x(t) − x₀</span>
          <span className="calc-op">=</span>
          <span className="calc-num">{signedFixed(x)}</span>
          <span className="calc-op">−</span>
          <span className="calc-num">({signedFixed(params.initialPosition)})</span>
          <span className="calc-op">=</span>
          <strong className="calc-num calc-result">{signedFixed(displacement)} m</strong>
        </>
      ),
    },
  ];

  if (averageVelocity === null || averageSpeed === null) {
    lines.push(
      {
        key: 'average-velocity',
        label: 'Avg. velocity',
        color: '#b48cff',
        content: (
          <>
            <span className="calc-sym">v_avg</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">Δx / Δt</span>
            <span className="calc-op">→</span>
            <strong className="calc-num calc-result">undefined at t = 0 (Δt = 0)</strong>
          </>
        ),
      },
      {
        key: 'distance',
        label: 'Total distance',
        color: '#f2b45f',
        content: (
          <>
            <span className="calc-sym">d</span>
            <span className="calc-op">=</span>
            <span className="calc-sym">|Δx|</span>
            <span className="calc-op">=</span>
            <strong className="calc-num calc-result">0.00 m</strong>
            <span className="calc-op">·</span>
            <span className="calc-sym">avg speed = d / Δt</span>
            <span className="calc-op">→</span>
            <strong className="calc-num calc-result">undefined at t = 0</strong>
          </>
        ),
      },
    );
    return lines;
  }

  lines.push({
    key: 'average-velocity',
    label: 'Avg. velocity',
    color: '#b48cff',
    content: (
      <>
        <span className="calc-sym">v_avg</span>
        <span className="calc-op">=</span>
        <span className="calc-sym">Δx / Δt</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{signedFixed(displacement)}</span>
        <span className="calc-op">/</span>
        <span className="calc-num">{t.toFixed(2)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{signedFixed(averageVelocity)} m/s</strong>
      </>
    ),
  });

  const turn = reversalTime(params);
  const hasTurned = turn !== null && turn <= t + 1e-9;
  const turnPosition = hasTurned && turn !== null ? positionAt(params, Math.min(turn, t)) : 0;
  const firstLeg = hasTurned ? Math.abs(turnPosition - params.initialPosition) : 0;
  const secondLeg = hasTurned ? Math.abs(x - turnPosition) : 0;

  lines.push({
    key: 'distance',
    label: 'Total distance',
    color: '#f2b45f',
    content: hasTurned ? (
      <>
        <span className="calc-sym">d</span>
        <span className="calc-op">=</span>
        <span className="calc-sym">|x_turn − x₀| + |x − x_turn|</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{firstLeg.toFixed(2)}</span>
        <span className="calc-op">+</span>
        <span className="calc-num">{secondLeg.toFixed(2)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{distance.toFixed(2)} m</strong>
        <span className="calc-op">·</span>
        <span className="calc-sym">speed = d / Δt</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{averageSpeed.toFixed(2)} m/s</strong>
      </>
    ) : (
      <>
        <span className="calc-sym">d</span>
        <span className="calc-op">=</span>
        <span className="calc-sym">|Δx|</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{distance.toFixed(2)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{distance.toFixed(2)} m</strong>
        <span className="calc-op">·</span>
        <span className="calc-sym">avg speed = d / Δt</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{distance.toFixed(2)}</span>
        <span className="calc-op">/</span>
        <span className="calc-num">{t.toFixed(2)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{averageSpeed.toFixed(2)} m/s</strong>
      </>
    ),
  });

  lines.push({
    key: 'velocity-squared',
    label: 'Velocity check',
    color: '#6ee7a8',
    content: (
      <>
        <span className="calc-sym">v²</span>
        <span className="calc-op">=</span>
        <span className="calc-sym">v₀² + 2aΔx</span>
        <span className="calc-op">→</span>
        <span className="calc-num">({signedFixed(v)})²</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{signedFixed(v * v)}</span>
        <span className="calc-op">·</span>
        <span className="calc-num">({signedFixed(params.initialVelocity)})²</span>
        <span className="calc-op">+ 2·</span>
        <span className="calc-num">({signedFixed(a)})</span>
        <span className="calc-op">·</span>
        <span className="calc-num">{addendFixed(displacement)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">
          {signedFixed(params.initialVelocity * params.initialVelocity + 2 * a * displacement)}
        </strong>
      </>
    ),
  });

  return lines;
}

function objectCalcLine(object: SimulatedMotionObject, showLabel: boolean): CalcLine {
  const { params, state } = object;
  const { t, v, a } = state;
  return {
    key: `motion-${object.id}`,
    label: showLabel ? object.meta.label : undefined,
    color: object.meta.color,
    content: (
      <>
        <span className="calc-sym">x(t)</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{signedFixed(params.initialPosition)}</span>
        <span className="calc-op">+</span>
        <span className="calc-num">{addendFixed(params.initialVelocity)}</span>
        <span className="calc-op">·</span>
        <span className="calc-num">{t.toFixed(2)}</span>
        <span className="calc-op">+ ½·</span>
        <span className="calc-num">({signedFixed(a)})</span>
        <span className="calc-op">·</span>
        <span className="calc-num">({t.toFixed(2)})²</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{signedFixed(state.x)} m</strong>
        <span className="calc-sep" aria-hidden="true" />
        <span className="calc-sym">v(t)</span>
        <span className="calc-op">=</span>
        <span className="calc-num">{signedFixed(params.initialVelocity)}</span>
        <span className="calc-op">+</span>
        <span className="calc-num">{addendFixed(a)}</span>
        <span className="calc-op">·</span>
        <span className="calc-num">{t.toFixed(2)}</span>
        <span className="calc-op">=</span>
        <strong className="calc-num calc-result">{signedFixed(v)} m/s</strong>
      </>
    ),
  };
}

export function MotionReadouts({ config, sim }: { config: MotionSimConfig; sim: MotionSimulation }) {
  const meeting = useMemo(
    () => analyzeMeeting(config.a, config.b, config.duration),
    [config.a, config.b, config.duration],
  );

  const primary = sim.objects[0];
  if (!primary) return null;

  if (sim.objects.length > 1) {
    const objectA = sim.objects[0];
    const objectB = sim.objects[1] ?? sim.objects[0];
    const turnA = directionChange(config.a, config.duration);
    const turnB = directionChange(config.b, config.duration);
    const arrivalA = timeToReachPosition(config.a, config.destination);
    const arrivalB = timeToReachPosition(config.b, config.destination);
    const inRun = (value: number | null): value is number =>
      value !== null && value <= config.duration + 1e-9;

    let raceText: string;
    let raceDetail: string;
    if (inRun(arrivalA) && inRun(arrivalB)) {
      if (Math.abs(arrivalA - arrivalB) <= 1e-6) {
        raceText =
          arrivalA <= 1e-9
            ? 'Both objects start at the destination.'
            : `Tie: both arrive at t = ${arrivalA.toFixed(2)} s.`;
      } else if (arrivalA < arrivalB) {
        raceText = `Object A arrives first at t = ${arrivalA.toFixed(2)} s.`;
      } else {
        raceText = `Object B arrives first at t = ${arrivalB.toFixed(2)} s.`;
      }
    } else if (inRun(arrivalA)) {
      raceText = `Only Object A reaches the destination, at t = ${arrivalA.toFixed(2)} s.`;
    } else if (inRun(arrivalB)) {
      raceText = `Only Object B reaches the destination, at t = ${arrivalB.toFixed(2)} s.`;
    } else {
      raceText = 'Neither object reaches the destination during this run.';
    }
    const timeText = (value: number | null) =>
      inRun(value) ? `t = ${value.toFixed(2)} s` : 'not reached';
    raceDetail = `A: ${timeText(arrivalA)} · B: ${timeText(arrivalB)} · destination x = ${formatNumber(config.destination, 1)} m`;

    const turnRows: { label: string; text: string; color: string }[] = [];
    for (const [label, color, turn] of [
      ['A', objectA.meta.color, turnA],
      ['B', objectB.meta.color, turnB],
    ] as const) {
      if (turn) {
        turnRows.push({
          label: `Object ${label}`,
          text: `turns at t = ${turn.time.toFixed(2)} s, x = ${turn.position.toFixed(2)} m`,
          color,
        });
      }
    }
    const noTurns = turnRows.length === 0;

    const calcLines = [objectCalcLine(objectA, true), objectCalcLine(objectB, true)];

    return (
      <div className="readouts readouts--comparison readouts--motion">
        <div className="readouts__bar">
          <span className="readouts__bar-label">Elapsed time</span>
          <strong className="readouts__bar-value">{formatNumber(sim.time, 2)} s</strong>
          <span className="readouts__bar-meta">
            Comparison mode · right is positive · destination x = {formatNumber(config.destination, 1)} m
          </span>
        </div>

        <div className="readouts__cards">
          <MotionCard object={objectA} />
          <MotionCard object={objectB} />
        </div>

        <div className="outcome-grid" aria-label="Comparison results for the whole run">
          <div className="outcome-card">
            <div className="outcome-card__head">
              <span>Meeting</span>
              <span className="outcome-card__badge">
                {meeting.kind === 'never'
                  ? 'Never'
                  : meeting.kind === 'always'
                    ? 'Together'
                    : meeting.kind === 'once'
                      ? 'One meeting'
                      : 'Two meetings'}
              </span>
            </div>
            <p className="outcome-card__main">{meetingSentence(meeting)}</p>
            <p className="outcome-card__detail">
              Solved x_A(t) = x_B(t) over 0…{formatNumber(config.duration, 1)} s.
            </p>
          </div>
          <div className="outcome-card">
            <div className="outcome-card__head">
              <span>Destination race</span>
              <span className="outcome-card__badge">x = {formatNumber(config.destination, 1)} m</span>
            </div>
            <p className="outcome-card__main">{raceText}</p>
            <p className="outcome-card__detail">{raceDetail}</p>
          </div>
          <div className="outcome-card">
            <div className="outcome-card__head">
              <span>Direction changes</span>
              <span className="outcome-card__badge">{noTurns ? 'None' : `${turnRows.length} turn${turnRows.length > 1 ? 's' : ''}`}</span>
            </div>
            {noTurns ? (
              <>
                <p className="outcome-card__main">No direction changes during this run.</p>
                <p className="outcome-card__detail">
                  Both velocities keep their sign (or stay zero) from start to finish.
                </p>
              </>
            ) : (
              <ul className="outcome-turns">
                {turnRows.map((row) => (
                  <li key={row.label}>
                    <span className="outcome-turns__dot" style={{ background: row.color }} aria-hidden="true" />
                    <span>
                      <strong>{row.label}</strong> {row.text}
                    </span>
                  </li>
                ))}
                <li className="outcome-turns__note">
                  {turnA === null || turnB === null
                    ? 'The other object keeps its direction for the whole run.'
                    : 'Both objects reverse once during the run.'}
                </li>
              </ul>
            )}
          </div>
        </div>

        <div className="table-scroll">
          <table className="compare-table motion-compare-table">
            <caption>Live measurements at t = {formatNumber(sim.time, 2)} s</caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col">Object A</th>
                <th scope="col">Object B</th>
              </tr>
            </thead>
            <tbody>
              <CompareRow label="Position x (m)" a={signedFixed(objectA.state.x)} b={signedFixed(objectB.state.x)} />
              <CompareRow label="Initial position x₀ (m)" a={signedFixed(objectA.params.initialPosition)} b={signedFixed(objectB.params.initialPosition)} />
              <CompareRow label="Displacement Δx (m)" a={signedFixed(objectA.state.displacement)} b={signedFixed(objectB.state.displacement)} />
              <CompareRow label="Total distance (m)" a={formatNumber(objectA.state.distance)} b={formatNumber(objectB.state.distance)} />
              <CompareRow label="Velocity v (m/s)" a={signedFixed(objectA.state.v)} b={signedFixed(objectB.state.v)} />
              <CompareRow label="Acceleration a (m/s²)" a={signedFixed(objectA.state.a)} b={signedFixed(objectB.state.a)} />
              <CompareRow label="Average velocity (m/s)" a={signedOrDash(objectA.state.averageVelocity)} b={signedOrDash(objectB.state.averageVelocity)} />
              <CompareRow label="Average speed (m/s)" a={signedOrDash(objectA.state.averageSpeed)} b={signedOrDash(objectB.state.averageSpeed)} />
            </tbody>
          </table>
        </div>

        <CalcStrip title="Live substitution" hint={CALC_HINT} lines={calcLines} />

        <p className="sr-only">
          {meetingSentence(meeting)} {raceText} {noTurns ? 'No direction changes during this run.' : turnRows.map((row) => `${row.label} ${row.text}.`).join(' ')}
        </p>
      </div>
    );
  }

  const { state } = primary;
  const metaParts = [
    `t = ${formatNumber(state.t, 2)} s`,
    `x = ${signedFixed(state.x, 2)} m`,
    `v = ${signedFixed(state.v, 2)} m/s`,
    `a = ${signedFixed(state.a, 2)} m/s²`,
  ];

  return (
    <div className="readouts readouts--motion">
      <div className="readouts__bar">
        <span className="readouts__bar-label">Motion state</span>
        <strong className={`phase-pill phase-pill--${state.phase}`}>{PHASE_LABEL[state.phase]}</strong>
        <span className="readouts__bar-meta">{metaParts.join(' · ')}</span>
      </div>

      <Stat label="Elapsed time" value={formatNumber(state.t, 2)} unit="s" />
      <Stat label="Current position" value={signedFixed(state.x, 2)} unit="m" />
      <Stat label="Initial position" value={signedFixed(state.initialPosition, 2)} unit="m" />
      <Stat
        label="Displacement"
        value={signedFixed(state.displacement, 2)}
        unit="m"
        direction={directionFor(state.displacement)}
      />
      <Stat label="Total distance" value={formatNumber(state.distance, 2)} unit="m" />
      <Stat label="Current velocity" value={signedFixed(state.v, 2)} unit="m/s" direction={directionFor(state.v)} />
      <Stat
        label="Average velocity"
        value={signedOrDash(state.averageVelocity, 2)}
        unit="m/s"
        direction={state.averageVelocity === null ? null : directionFor(state.averageVelocity)}
      />
      <Stat label="Current acceleration" value={signedFixed(state.a, 2)} unit="m/s²" direction={directionFor(state.a)} />
      <Stat label="Average speed" value={signedOrDash(state.averageSpeed, 2)} unit="m/s" />

      <CalcStrip title="Live substitution" hint={CALC_HINT} lines={singleCalcLines(primary)} />

      <p className="sr-only">
        {PHASE_LABEL[state.phase]}. Position {signedFixed(state.x, 2)} metres. Displacement{' '}
        {signedFixed(state.displacement, 2)} metres. Total distance {formatNumber(state.distance, 2)}{' '}
        metres. Velocity {signedFixed(state.v, 2)} metres per second. Acceleration{' '}
        {signedFixed(state.a, 2)} metres per second squared.
      </p>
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

function MotionCard({ object }: { object: SimulatedMotionObject }) {
  const { state, meta, params } = object;
  const rows: { label: string; value: string; unit: string; direction?: DirectionInfo | null }[] = [
    { label: 'Current position', value: signedFixed(state.x, 2), unit: 'm' },
    { label: 'Initial position', value: signedFixed(params.initialPosition, 2), unit: 'm' },
    { label: 'Displacement', value: signedFixed(state.displacement, 2), unit: 'm', direction: directionFor(state.displacement) },
    { label: 'Total distance', value: formatNumber(state.distance, 2), unit: 'm' },
    { label: 'Velocity', value: signedFixed(state.v, 2), unit: 'm/s', direction: directionFor(state.v) },
    { label: 'Acceleration', value: signedFixed(state.a, 2), unit: 'm/s²', direction: directionFor(state.a) },
    {
      label: 'Average velocity',
      value: signedOrDash(state.averageVelocity, 2),
      unit: 'm/s',
      direction: state.averageVelocity === null ? null : directionFor(state.averageVelocity),
    },
    { label: 'Average speed', value: signedOrDash(state.averageSpeed, 2), unit: 'm/s' },
  ];

  return (
    <div className="readout-card motion-card" style={{ borderColor: meta.color }}>
      <div className="readout-card__head">
        <span className="readout-card__dot" style={{ background: meta.color }} aria-hidden="true" />
        <h3>{meta.label}</h3>
        <span className="readout-card__mass">a = {signedFixed(state.a, 2)} m/s²</span>
      </div>
      <div className="motion-card__status">
        <div className={`phase-pill phase-pill--${state.phase}`}>{PHASE_LABEL[state.phase]}</div>
        <span className="motion-card__direction">
          {directionInfo(state.v).arrow} {directionInfo(state.v).word}
        </span>
      </div>
      <dl className="readout-card__rows motion-card__rows">
        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>
              {row.value}
              {row.unit ? <span> {row.unit}</span> : null}
              <Arrow direction={row.direction} />
            </dd>
          </div>
        ))}
      </dl>
      <div className="motion-card__calc">
        <p>
          x(t) = {signedFixed(params.initialPosition)} + {addendFixed(params.initialVelocity)}t + ½·(
          {signedFixed(params.acceleration)})t²
        </p>
        <p>v(t) = {signedFixed(params.initialVelocity)} + {addendFixed(params.acceleration)}t</p>
      </div>
    </div>
  );
}

