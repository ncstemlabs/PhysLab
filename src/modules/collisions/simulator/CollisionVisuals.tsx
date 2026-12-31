import { formatNumber, signedFixed } from '../../../lib/format';
import type { SystemState } from '../../../physics/collisions';
import { BeforeAfterChart } from './BeforeAfterChart';
import type { CollisionObjectConfig } from './config';
import type { CollisionSimulation } from './useCollisionSimulation';

interface CollisionVisualsProps {
  sim: CollisionSimulation;
  a: CollisionObjectConfig;
  b: CollisionObjectConfig;
}

interface BarRowProps {
  label: string;
  color: string;
  value: number;
  unit: string;
  display: string;
  max: number;
  signed?: boolean;
  total?: boolean;
}

function BarRow({ label, color, value, unit, display, max, signed = false, total = false }: BarRowProps) {
  const ratio = max > 0 ? Math.min(Math.abs(value) / max, 1) : 0;
  const width = `${ratio * 100}%`;
  const minWidth = ratio > 0 ? 2 : 0;

  return (
    <div className={`bar-row${total ? ' bar-row--total' : ''}`}>
      <span className="bar-row__label">
        <span className="bar-row__dot" style={{ background: color }} aria-hidden="true" />
        {label}
      </span>
      {signed ? (
        <div className="signed-bar" aria-hidden="true">
          <div className="signed-bar__half signed-bar__half--left">
            {value < 0 ? (
              <span className="signed-bar__fill" style={{ width, minWidth, background: color }} />
            ) : null}
          </div>
          <div className="signed-bar__half signed-bar__half--right">
            {value > 0 ? (
              <span className="signed-bar__fill" style={{ width, minWidth, background: color }} />
            ) : null}
          </div>
        </div>
      ) : (
        <div className="bar-track" aria-hidden="true">
          <span
            className="bar-track__fill"
            style={{ width, minWidth, background: color }}
          />
        </div>
      )}
      <span className="bar-row__value">
        {display}
        <span>{unit}</span>
      </span>
    </div>
  );
}

function formatCell(value: number | null, signed = false): string {
  if (value === null) return '—';
  return signed ? signedFixed(value, 2) : formatNumber(value, 2);
}

export function CollisionVisuals({ sim, a, b }: CollisionVisualsProps) {
  const { scenario, snapshot } = sim;
  const before = scenario.before;
  const after: SystemState | null = snapshot.collided ? scenario.after : null;
  const totalColor = '#9db8dc';
  const energyAfterColor = '#f2b45f';

  const momentumMax = Math.max(
    Math.abs(snapshot.momentumA),
    Math.abs(snapshot.momentumB),
    Math.abs(snapshot.totalMomentum),
  );
  const energyMax = Math.max(
    snapshot.kineticEnergyA,
    snapshot.kineticEnergyB,
    snapshot.totalKineticEnergy,
  );

  const compareStatus = after
    ? 'After impact'
    : scenario.willCollide
      ? 'Waiting for impact'
      : 'No collision';
  const energyDelta = scenario.kineticEnergyChange;
  const energyPercent =
    before.totalKineticEnergy > 1e-9 ? (energyDelta / before.totalKineticEnergy) * 100 : 0;

  let note: string;
  if (!after) {
    note = scenario.willCollide
      ? 'Run the collision to show the after values beside the before values.'
      : 'These objects never meet: their velocities stay the same, so there is no after state.';
  } else if (Math.abs(energyDelta) < 0.005) {
    note = 'Momentum is conserved and total kinetic energy is unchanged: this is an elastic collision.';
  } else {
    note = `Momentum is conserved. Total kinetic energy fell by ${formatNumber(
      Math.abs(energyDelta),
      2,
    )} J (${formatNumber(Math.abs(energyPercent), 1)}%).`;
  }

  return (
    <section className="collision-viz" aria-label="Momentum and kinetic energy visualisation">
      <header className="graph-panel__head">
        <div>
          <h3>Momentum and energy</h3>
          <p>Live bars come from the current state. The before and after charts unlock once the objects collide.</p>
        </div>
        <span className="graph-panel__badge">Live values</span>
      </header>

      <div className="collision-viz__bars">
        <div className="bar-group" role="group" aria-label="Live momentum bars">
          <div className="bar-group__head">
            <h4>Momentum</h4>
            <span>p = mv · kg·m/s</span>
          </div>
          <BarRow
            label="Object A"
            color={a.color}
            value={snapshot.momentumA}
            unit="kg·m/s"
            display={signedFixed(snapshot.momentumA, 2)}
            max={momentumMax}
            signed
          />
          <BarRow
            label="Object B"
            color={b.color}
            value={snapshot.momentumB}
            unit="kg·m/s"
            display={signedFixed(snapshot.momentumB, 2)}
            max={momentumMax}
            signed
          />
          <BarRow
            label="Total system"
            color={totalColor}
            value={snapshot.totalMomentum}
            unit="kg·m/s"
            display={signedFixed(snapshot.totalMomentum, 2)}
            max={momentumMax}
            signed
            total
          />
          <p className="bar-group__foot">Negative momentum points left, positive points right.</p>
        </div>

        <div className="bar-group" role="group" aria-label="Live kinetic energy bars">
          <div className="bar-group__head">
            <h4>Kinetic energy</h4>
            <span>KE = ½mv² · J</span>
          </div>
          <BarRow
            label="Object A"
            color={a.color}
            value={snapshot.kineticEnergyA}
            unit="J"
            display={formatNumber(snapshot.kineticEnergyA, 2)}
            max={energyMax}
          />
          <BarRow
            label="Object B"
            color={b.color}
            value={snapshot.kineticEnergyB}
            unit="J"
            display={formatNumber(snapshot.kineticEnergyB, 2)}
            max={energyMax}
          />
          <BarRow
            label="Total system"
            color={totalColor}
            value={snapshot.totalKineticEnergy}
            unit="J"
            display={formatNumber(snapshot.totalKineticEnergy, 2)}
            max={energyMax}
            total
          />
          <p className="bar-group__foot">Kinetic energy is never negative: KE = ½mv².</p>
        </div>
      </div>

      <div className="collision-compare">
        <div className="collision-compare__head">
          <h4 className="collision-compare__title">Before vs after</h4>
          <span
            className={`phase-pill phase-pill--${
              after ? 'after' : scenario.willCollide ? 'before' : 'none'
            }`}
          >
            {compareStatus}
          </span>
        </div>
        <p className="collision-compare__note">{note}</p>

        <div className="ba-charts">
          <BeforeAfterChart
            title="Total momentum"
            unit="kg·m/s"
            before={before.totalMomentum}
            after={after ? after.totalMomentum : null}
            signed
            afterColor="#5b9dff"
          />
          <BeforeAfterChart
            title="Total kinetic energy"
            unit="J"
            before={before.totalKineticEnergy}
            after={after ? after.totalKineticEnergy : null}
            afterColor={energyAfterColor}
          />
        </div>

        <div className="collision-compare__table-wrap">
          <table className="collision-table">
            <caption className="sr-only">
              Before and after values for the collision. After values appear once the objects collide.
            </caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col">Before</th>
                <th scope="col">After</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Object A velocity (m/s)</th>
                <td>{formatCell(before.velocityA, true)}</td>
                <td className={after ? '' : 'is-empty'}>
                  {formatCell(after ? after.velocityA : null, true)}
                </td>
              </tr>
              <tr>
                <th scope="row">Object B velocity (m/s)</th>
                <td>{formatCell(before.velocityB, true)}</td>
                <td className={after ? '' : 'is-empty'}>
                  {formatCell(after ? after.velocityB : null, true)}
                </td>
              </tr>
              <tr>
                <th scope="row">Total momentum (kg·m/s)</th>
                <td>{formatCell(before.totalMomentum, true)}</td>
                <td className={after ? '' : 'is-empty'}>
                  {formatCell(after ? after.totalMomentum : null, true)}
                </td>
              </tr>
              <tr>
                <th scope="row">Total kinetic energy (J)</th>
                <td>{formatCell(before.totalKineticEnergy)}</td>
                <td className={after ? '' : 'is-empty'}>
                  {formatCell(after ? after.totalKineticEnergy : null)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {after ? (
          <dl className="collision-compare__deltas">
            <div>
              <dt>Momentum error</dt>
              <dd>{formatNumber(scenario.momentumError, 2)} kg·m/s</dd>
            </div>
            <div>
              <dt>Kinetic energy change</dt>
              <dd>{signedFixed(energyDelta, 2)} J</dd>
            </div>
            <div>
              <dt>Kinetic energy lost</dt>
              <dd>{formatNumber(scenario.kineticEnergyLost, 2)} J</dd>
            </div>
          </dl>
        ) : null}
      </div>
    </section>
  );
}
