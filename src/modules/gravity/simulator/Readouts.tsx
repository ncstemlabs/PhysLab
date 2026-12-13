import { formatNumber } from '../../../lib/format';
import { weight } from '../../../physics/gravity';
import type { GravitySimulation } from './useGravitySimulation';

interface ReadoutsProps {
  sim: GravitySimulation;
  gravity: number;
  comparison: boolean;
}

export function Readouts({ sim, gravity, comparison }: ReadoutsProps) {
  const primary = sim.bodies[0];

  if (comparison) {
    return (
      <div className="readouts readouts--comparison">
        <div className="readouts__bar">
          <span className="readouts__bar-label">Elapsed time</span>
          <strong className="readouts__bar-value">{formatNumber(sim.time, 2)} s</strong>
          <span className="readouts__bar-meta">
            Simulation speed {sim.speed}× · ideal free fall
          </span>
        </div>
        <div className="readouts__cards">
          {sim.bodies.map((body) => (
            <div key={body.id} className="readout-card" style={{ borderColor: body.color }}>
              <div className="readout-card__head">
                <span className="readout-card__dot" style={{ background: body.color }} />
                <h3>{body.label}</h3>
                <span className="readout-card__mass">{formatNumber(body.config.mass, 1)} kg</span>
              </div>
              <dl className="readout-card__rows">
                <div>
                  <dt>Height</dt>
                  <dd>
                    {formatNumber(body.sample.height, 2)} <span>m</span>
                  </dd>
                </div>
                <div>
                  <dt>Velocity</dt>
                  <dd>
                    {formatNumber(body.sample.speed, 2)} <span>m/s</span>
                  </dd>
                </div>
                <div>
                  <dt>Weight</dt>
                  <dd>
                    {formatNumber(weight(body.config.mass, gravity), 2)} <span>N</span>
                  </dd>
                </div>
                <div>
                  <dt>Acceleration</dt>
                  <dd>
                    {formatNumber(gravity, 2)} <span>m/s²</span>
                  </dd>
                </div>
                <div>
                  <dt>Ground time</dt>
                  <dd>
                    {formatNumber(body.fallTime, 2)} <span>s</span>
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!primary) return null;

  return (
    <div className="readouts">
      <Stat label="Elapsed time" value={formatNumber(sim.time, 2)} unit="s" />
      <Stat label="Height" value={formatNumber(primary.sample.height, 2)} unit="m" />
      <Stat label="Velocity" value={formatNumber(primary.sample.speed, 2)} unit="m/s" down />
      <Stat label="Acceleration" value={formatNumber(gravity, 2)} unit="m/s²" down />
      <Stat
        label="Weight, F = mg"
        value={formatNumber(weight(primary.config.mass, gravity), 2)}
        unit="N"
      />
      <p className="readouts__note">
        Analytic ground time <strong>{formatNumber(primary.fallTime, 2)} s</strong>
        <span aria-hidden="true"> · </span>
        <span className="readouts__note-muted">ideal free fall, no air resistance</span>
      </p>
    </div>
  );
}

interface StatProps {
  label: string;
  value: string;
  unit: string;
  down?: boolean;
}

function Stat({ label, value, unit, down }: StatProps) {
  return (
    <div className="readout">
      <span className="readout__label">{label}</span>
      <span className="readout__value">
        {value}
        {down ? (
          <span className="readout__direction" aria-label="downward">
            ↓
          </span>
        ) : null}
        <span className="readout__unit">{unit}</span>
      </span>
    </div>
  );
}
