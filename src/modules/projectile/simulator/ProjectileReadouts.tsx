import type { ReactNode } from 'react';
import { CalcStrip, type CalcLine } from '../../../components/ui/CalcStrip';
import { addendFixed, formatNumber, signedFixed } from '../../../lib/format';
import { initialVelocities } from '../../../physics/projectile';
import { angleText } from './config';
import type { ProjectileLaunch, ProjectileSimulation } from './useProjectileSimulation';

function isDragging(launch: ProjectileLaunch): boolean {
  return launch.conditions.airResistance && launch.conditions.drag > 0;
}

/** vx = v0·cos θ and vy = v0·sin θ − g·t with the live numbers filled in. */
function idealVelocityEquation(launch: ProjectileLaunch): ReactNode {
  const { config, state } = launch;
  const { vx, vy } = initialVelocities(launch.conditions);
  return (
    <>
      <span className="calc-sym calc-sym--vel">vx</span>
      <span className="calc-op">=</span>
      <span className="calc-sym">v₀</span>
      <span className="calc-op">· cos</span>
      <span className="calc-sym calc-sym--angle">θ</span>
      <span className="calc-op">=</span>
      <span className="calc-num">{config.speed.toFixed(2)}</span>
      <span className="calc-op">× cos</span>
      <span className="calc-num">{angleText(config.angle)}°</span>
      <span className="calc-op">≈</span>
      <strong className="calc-num calc-result">{vx.toFixed(2)} m/s</strong>
      <span className="calc-sep" aria-hidden="true" />
      <span className="calc-sym calc-sym--vel">vy</span>
      <span className="calc-op">=</span>
      <span className="calc-sym">v₀</span>
      <span className="calc-op">· sin</span>
      <span className="calc-sym calc-sym--angle">θ</span>
      <span className="calc-op">−</span>
      <span className="calc-sym calc-sym--field">g</span>
      <span className="calc-op">·</span>
      <span className="calc-sym">t</span>
      <span className="calc-op">=</span>
      <span className="calc-num">{vy.toFixed(2)}</span>
      <span className="calc-op">−</span>
      <span className="calc-num">{config.gravity.toFixed(2)}</span>
      <span className="calc-op">×</span>
      <span className="calc-num">{state.time.toFixed(2)}</span>
      <span className="calc-op">≈</span>
      <strong className="calc-num calc-result">{signedFixed(state.vy)} m/s</strong>
    </>
  );
}

/** x = vx·t and y = h0 + vy0·t − ½·g·t² with the live numbers filled in. */
function positionEquation(launch: ProjectileLaunch): ReactNode {
  const { config, state } = launch;
  const { vy } = initialVelocities(launch.conditions);
  const t = state.time;
  return (
    <>
      <span className="calc-sym">x</span>
      <span className="calc-op">=</span>
      <span className="calc-sym calc-sym--vel">vx</span>
      <span className="calc-op">·</span>
      <span className="calc-sym">t</span>
      <span className="calc-op">=</span>
      <span className="calc-num">{state.vx.toFixed(2)}</span>
      <span className="calc-op">×</span>
      <span className="calc-num">{t.toFixed(2)}</span>
      <span className="calc-op">≈</span>
      <strong className="calc-num calc-result">{state.x.toFixed(2)} m</strong>
      <span className="calc-sep" aria-hidden="true" />
      <span className="calc-sym">y</span>
      <span className="calc-op">=</span>
      <span className="calc-sym">h₀</span>
      <span className="calc-op">+</span>
      <span className="calc-sym">vy₀</span>
      <span className="calc-op">·</span>
      <span className="calc-sym">t</span>
      <span className="calc-op">− ½ ·</span>
      <span className="calc-sym calc-sym--field">g</span>
      <span className="calc-op">·</span>
      <span className="calc-sym">t²</span>
      <span className="calc-op">=</span>
      <span className="calc-num">{config.height.toFixed(2)}</span>
      <span className="calc-op">+</span>
      <span className="calc-num">{vy.toFixed(2)}</span>
      <span className="calc-op">×</span>
      <span className="calc-num">{t.toFixed(2)}</span>
      <span className="calc-op">− ½ ×</span>
      <span className="calc-num">{config.gravity.toFixed(2)}</span>
      <span className="calc-op">×</span>
      <span className="calc-num">{t.toFixed(2)}²</span>
      <span className="calc-op">≈</span>
      <strong className="calc-num calc-result">{state.y.toFixed(2)} m</strong>
    </>
  );
}

/** Speed from its components: |v| = √(vx² + vy²). */
function dragSpeedEquation(launch: ProjectileLaunch): ReactNode {
  const { state } = launch;
  return (
    <>
      <span className="calc-sym calc-sym--vel">vx</span>
      <span className="calc-op">=</span>
      <span className="calc-num">{state.vx.toFixed(2)} m/s</span>
      <span className="calc-sep" aria-hidden="true" />
      <span className="calc-sym calc-sym--vel">vy</span>
      <span className="calc-op">=</span>
      <span className="calc-num">{signedFixed(state.vy)} m/s</span>
      <span className="calc-sep" aria-hidden="true" />
      <span className="calc-sym calc-sym--vel">|v|</span>
      <span className="calc-op">= √(vx² + vy²) = √(</span>
      <span className="calc-num">{state.vx.toFixed(2)}² + ({signedFixed(state.vy)})²</span>
      <span className="calc-op">) ≈</span>
      <strong className="calc-num calc-result">{state.speed.toFixed(2)} m/s</strong>
    </>
  );
}

/** Drag acceleration: ax = −k·|v|·vx and ay = −g − k·|v|·vy. */
function dragAccelerationEquation(launch: ProjectileLaunch): ReactNode {
  const { state, config } = launch;
  const k = config.airResistance ? config.drag : 0;
  return (
    <>
      <span className="calc-sym calc-sym--accel">ax</span>
      <span className="calc-op">= −</span>
      <span className="calc-sym">k</span>
      <span className="calc-op">·</span>
      <span className="calc-sym calc-sym--vel">|v|</span>
      <span className="calc-op">·</span>
      <span className="calc-sym calc-sym--vel">vx</span>
      <span className="calc-op">= −</span>
      <span className="calc-num">{k.toFixed(3)}</span>
      <span className="calc-op">×</span>
      <span className="calc-num">{state.speed.toFixed(2)}</span>
      <span className="calc-op">×</span>
      <span className="calc-num">{state.vx.toFixed(2)}</span>
      <span className="calc-op">≈</span>
      <strong className="calc-num calc-result">{signedFixed(state.ax)} m/s²</strong>
      <span className="calc-sep" aria-hidden="true" />
      <span className="calc-sym calc-sym--accel">ay</span>
      <span className="calc-op">= −</span>
      <span className="calc-sym calc-sym--field">g</span>
      <span className="calc-op">−</span>
      <span className="calc-sym">k</span>
      <span className="calc-op">·</span>
      <span className="calc-sym calc-sym--vel">|v|</span>
      <span className="calc-op">·</span>
      <span className="calc-sym calc-sym--vel">vy</span>
      <span className="calc-op">= −</span>
      <span className="calc-num">{config.gravity.toFixed(2)}</span>
      <span className="calc-op">−</span>
      <span className="calc-num">{k.toFixed(3)}</span>
      <span className="calc-op">×</span>
      <span className="calc-num">{state.speed.toFixed(2)}</span>
      <span className="calc-op">×</span>
      <span className="calc-num">{addendFixed(state.vy)}</span>
      <span className="calc-op">≈</span>
      <strong className="calc-num calc-result">{signedFixed(state.ay)} m/s²</strong>
    </>
  );
}

function singleCalcLines(launch: ProjectileLaunch): CalcLine[] {
  if (isDragging(launch)) {
    return [
      { key: 'speed', content: dragSpeedEquation(launch) },
      { key: 'accel', content: dragAccelerationEquation(launch) },
    ];
  }
  return [
    { key: 'velocity', content: idealVelocityEquation(launch) },
    { key: 'position', content: positionEquation(launch) },
  ];
}

function comparisonCalcLines(launches: readonly ProjectileLaunch[]): CalcLine[] {
  return launches.map((launch) => ({
    key: launch.id,
    label: launch.label,
    color: launch.color,
    content: isDragging(launch) ? (
      <>
        {dragAccelerationEquation(launch)}
        <span className="calc-sep" aria-hidden="true" />
        {dragSpeedEquation(launch)}
      </>
    ) : (
      idealVelocityEquation(launch)
    ),
  }));
}

function VertArrow({ value }: { value: number }) {
  if (Math.abs(value) < 0.005) return null;
  const up = value > 0;
  return (
    <span className="readout__direction" aria-label={up ? 'upward' : 'downward'}>
      {up ? '↑' : '↓'}
    </span>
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
        <VertArrow value={arrow} />
        <span className="readout__unit">{unit}</span>
      </span>
    </div>
  );
}

export function ProjectileReadouts({ sim }: { sim: ProjectileSimulation }) {
  if (sim.launches.length > 1) return <ComparisonReadouts sim={sim} />;
  const launch = sim.launches[0];
  if (!launch) return null;
  const { state, summary, config } = launch;
  const drag = isDragging(launch);
  // Totals appear only after the simulation clock has finished the flight, not
  // at time zero (a 0 m/s, 0 m launch has zero flight time and lands at once).
  const landed = sim.status === 'landed';

  return (
    <div className="readouts readouts--projectile">
      <div className="readouts__bar">
        <span className="readouts__bar-label">Model</span>
        <strong
          className={`motion-pill ${
            drag ? 'motion-pill--decelerating' : 'motion-pill--constant-velocity'
          }`}
        >
          {drag ? 'Quadratic drag' : 'Ideal parabola'}
        </strong>
        <span className="readouts__bar-meta">
          v₀ = {config.speed.toFixed(1)} m/s · θ = {angleText(config.angle)}° · h₀ ={' '}
          {config.height.toFixed(1)} m · g = {config.gravity.toFixed(2)} m/s²
          {drag ? ` · k = ${config.drag.toFixed(3)} 1/m` : ''}
        </span>
      </div>

      <Stat label="Elapsed time" value={formatNumber(state.time, 2)} unit="s" />
      <Stat label="Horizontal distance" value={formatNumber(state.x, 2)} unit="m" />
      <Stat label="Vertical displacement" value={formatNumber(state.y, 2)} unit="m" />
      <Stat label="Horizontal velocity" value={formatNumber(state.vx, 2)} unit="m/s" />
      <Stat label="Vertical velocity" value={formatNumber(state.vy, 2)} unit="m/s" arrow={state.vy} />
      <Stat label="Speed" value={formatNumber(state.speed, 2)} unit="m/s" />
      <Stat label="Horizontal acceleration" value={formatNumber(state.ax, 2)} unit="m/s²" />
      <Stat label="Vertical acceleration" value={formatNumber(state.ay, 2)} unit="m/s²" arrow={state.ay} />

      <section className={`flight-summary${landed ? ' is-live' : ''}`} aria-label="Flight summary">
        <div className="flight-summary__head">
          <span className="flight-summary__title">Flight summary</span>
          <span className="flight-summary__meta">
            {landed ? 'Landed · totals for this launch' : 'Land the projectile to reveal the totals'}
          </span>
        </div>
        <dl className="flight-summary__grid">
          <div>
            <dt>Maximum height</dt>
            <dd>{landed ? `${formatNumber(summary.maxHeight, 2)} m` : '—'}</dd>
          </div>
          <div>
            <dt>Total flight time</dt>
            <dd>{landed ? `${formatNumber(summary.flightTime, 2)} s` : '—'}</dd>
          </div>
          <div>
            <dt>Horizontal range</dt>
            <dd>{landed ? `${formatNumber(summary.range, 2)} m` : '—'}</dd>
          </div>
          <div>
            <dt>Final velocity</dt>
            <dd>
              {landed ? `${formatNumber(summary.finalSpeed, 2)} m/s` : '—'}
              {landed ? (
                <span className="flight-summary__sub">
                  {formatNumber(summary.finalAngle, 1)}° below horizontal
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
      </section>

      <CalcStrip
        hint={drag ? 'Quadratic drag · rounded to 2 decimals' : 'Rounded to 2 decimals'}
        lines={singleCalcLines(launch)}
      />
    </div>
  );
}

interface Metric {
  label: string;
  pick: (launch: ProjectileLaunch) => number;
  unit: string;
}

const METRICS: readonly Metric[] = [
  { label: 'Maximum height', pick: (launch) => launch.summary.maxHeight, unit: 'm' },
  { label: 'Flight time', pick: (launch) => launch.summary.flightTime, unit: 's' },
  { label: 'Horizontal range', pick: (launch) => launch.summary.range, unit: 'm' },
  { label: 'Final speed', pick: (launch) => launch.summary.finalSpeed, unit: 'm/s' },
];

function signedDelta(value: number): string {
  if (Math.abs(value) < 0.005) return '0.00';
  return `${value > 0 ? '+' : '−'}${Math.abs(value).toFixed(2)}`;
}

function ComparisonReadouts({ sim }: { sim: ProjectileSimulation }) {
  const [a, b] = sim.launches;
  if (!a || !b) return null;
  const anyDrag = sim.launches.some(isDragging);

  return (
    <div className="readouts readouts--comparison readouts--projectile">
      <div className="readouts__bar">
        <span className="readouts__bar-label">Elapsed time</span>
        <strong className="readouts__bar-value">{formatNumber(sim.time, 2)} s</strong>
        <span className="readouts__bar-meta">
          Two launches · {anyDrag ? 'quadratic drag where enabled' : 'ideal parabolas'}
        </span>
      </div>

      <div className="readouts__cards">
        {sim.launches.map((launch) => (
          <div key={launch.id} className="readout-card" style={{ borderColor: launch.color }}>
            <div className="readout-card__head">
              <span className="readout-card__dot" style={{ background: launch.color }} />
              <h3>{launch.label}</h3>
              <span className="readout-card__mass">
                {launch.config.speed.toFixed(1)} m/s · {angleText(launch.config.angle)}° ·{' '}
                {launch.config.height.toFixed(1)} m
              </span>
            </div>
            <p className="readout-card__meta">
              g = {launch.config.gravity.toFixed(2)} m/s² ·{' '}
              {isDragging(launch)
                ? `drag k = ${launch.config.drag.toFixed(3)} 1/m`
                : 'no air resistance'}
            </p>
            <dl className="readout-card__rows">
              <div>
                <dt>Horizontal distance</dt>
                <dd>
                  {formatNumber(launch.state.x, 2)} <span>m</span>
                </dd>
              </div>
              <div>
                <dt>Vertical displacement</dt>
                <dd>
                  {formatNumber(launch.state.y, 2)} <span>m</span>
                </dd>
              </div>
              <div>
                <dt>Horizontal velocity</dt>
                <dd>
                  {formatNumber(launch.state.vx, 2)} <span>m/s</span>
                </dd>
              </div>
              <div>
                <dt>Vertical velocity</dt>
                <dd>
                  {formatNumber(launch.state.vy, 2)} <span>m/s</span> <VertArrow value={launch.state.vy} />
                </dd>
              </div>
              <div>
                <dt>Speed</dt>
                <dd>
                  {formatNumber(launch.state.speed, 2)} <span>m/s</span>
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      <div className="compare-wrap">
        <table className="compare-table">
          <caption className="sr-only">
            Flight comparison between Launch A and Launch B, computed from the current trajectories
          </caption>
          <thead>
            <tr>
              <th scope="col">Flight result</th>
              <th scope="col">
                <span className="compare-dot" style={{ background: a.color }} aria-hidden="true" />
                Launch A
              </th>
              <th scope="col">
                <span className="compare-dot" style={{ background: b.color }} aria-hidden="true" />
                Launch B
              </th>
              <th scope="col">B − A</th>
            </tr>
          </thead>
          <tbody>
            {METRICS.map((metric) => {
              const va = metric.pick(a);
              const vb = metric.pick(b);
              const diff = vb - va;
              return (
                <tr key={metric.label}>
                  <th scope="row">{metric.label}</th>
                  <td>
                    {formatNumber(va, 2)} <span>{metric.unit}</span>
                  </td>
                  <td>
                    {formatNumber(vb, 2)} <span>{metric.unit}</span>
                  </td>
                  <td className={diff > 0.005 ? 'is-pos' : diff < -0.005 ? 'is-neg' : ''}>
                    {signedDelta(diff)} <span>{metric.unit}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <CalcStrip
        hint={`Live substitution${anyDrag ? ' · quadratic drag' : ''} · rounded to 2 decimals`}
        lines={comparisonCalcLines(sim.launches)}
      />
    </div>
  );
}
