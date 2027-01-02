import { useMemo } from 'react';
import { Button } from '../../components/ui/Controls';
import { formatNumber, signedFixed } from '../../lib/format';
import { circularStateAt, type CircularState } from '../../physics/circular';
import {
  COMPARISON_PRESETS,
  CIRCULAR_OBJECTS,
  effectiveTangentialAcceleration,
  type CircularSimConfig,
} from './simulator/config';
import { DIRECTION_GLYPH, DIRECTION_LABEL, ratioSentence } from './simulator/labels';

interface CircularComparisonProps {
  config: CircularSimConfig;
  /** Load a comparison setup into the simulator and run it. */
  onLoad: (config: CircularSimConfig) => void;
  /** Switch the current simulator setup to comparison mode without running. */
  onEnableComparison: () => void;
}

interface ComparisonValues {
  a: CircularState;
  b: CircularState;
}

function initialValues(config: CircularSimConfig): ComparisonValues {
  const aT = effectiveTangentialAcceleration(config);
  return {
    a: circularStateAt(config.a, aT, 0),
    b: circularStateAt(config.b, aT, 0),
  };
}

function speedDetail(values: ComparisonValues): string {
  const { a, b } = values;
  return `A: ${formatNumber(a.speed, 2)} m/s ${DIRECTION_GLYPH[a.direction]} · B: ${formatNumber(b.speed, 2)} m/s ${DIRECTION_GLYPH[b.direction]}`;
}

function angularDetail(values: ComparisonValues): string {
  const { a, b } = values;
  return `A: ${signedFixed(a.angularVelocity, 2)} rad/s ${DIRECTION_LABEL[a.direction]} · B: ${signedFixed(b.angularVelocity, 2)} rad/s ${DIRECTION_LABEL[b.direction]}`;
}

function pairDetail(a: string, b: string): string {
  return `A: ${a} · B: ${b}`;
}

export function CircularComparison({
  config,
  onLoad,
  onEnableComparison,
}: CircularComparisonProps) {
  const presetPreviews = useMemo(
    () =>
      COMPARISON_PRESETS.map((preset) => ({
        preset,
        values: initialValues(preset.config),
      })),
    [],
  );

  const live = useMemo(() => {
    if (!config.comparison) return null;
    return initialValues(config);
  }, [config]);

  return (
    <div className="circular-comparison motion-comparison">
      <div className="comparison-presets">
        <div className="comparison-presets__head">
          <h3>Comparison presets</h3>
          <p>
            Each card loads both objects into the simulator above and starts the run. The values
            and outcome lines are calculated from the physics of each setup, not canned text. Both
            circles share one radius scale so the path sizes can be compared directly.
          </p>
        </div>
        <div className="comparison-preset-grid">
          {presetPreviews.map(({ preset, values }, index) => {
            const { a, b } = values;
            const acSentence = ratioSentence(
              a.centripetalAcceleration,
              b.centripetalAcceleration,
              'centripetal acceleration',
              'm/s²',
            );
            const forceSentence = ratioSentence(
              a.centripetalForce,
              b.centripetalForce,
              'centripetal force',
              'N',
            );
            return (
              <article className="comparison-preset" key={preset.id}>
                <header className="comparison-preset__head">
                  <h4>{preset.label}</h4>
                  <span>{preset.tag ?? 'Preset'}</span>
                </header>
                <p className="comparison-preset__hint">{preset.hint}</p>
                <dl className="comparison-preset__rows">
                  {CIRCULAR_OBJECTS.map((meta) => {
                    const state = meta.id === 'A' ? a : b;
                    return (
                      <div key={meta.id}>
                        <dt>
                          <span className="meta-dot" style={{ background: meta.color }} aria-hidden="true" />
                          {meta.label}
                        </dt>
                        <dd>
                          <span>
                            m {formatNumber(state.mass, 2)} kg · r {formatNumber(state.radius, 2)} m · v{' '}
                            {formatNumber(state.speed, 2)} m/s
                          </span>
                          <span>
                            ω {formatNumber(state.angularSpeed, 2)} rad/s · a_c{' '}
                            {formatNumber(state.centripetalAcceleration, 2)} m/s² · F_c{' '}
                            {formatNumber(state.centripetalForce, 2)} N
                          </span>
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                <p className="comparison-preset__result">
                  {acSentence} {forceSentence}
                </p>
                <Button
                  variant={index === COMPARISON_PRESETS.length - 1 ? 'primary' : 'secondary'}
                  onClick={() => onLoad(preset.config)}
                  ariaLabel={`Load and run comparison preset: ${preset.tag ?? ''} ${preset.label}`.trim()}
                >
                  Load and run
                </Button>
              </article>
            );
          })}
        </div>
      </div>

      {live ? (
        <section className="comparison-report" aria-label="Live comparison report for the current simulator setup">
          <header className="graph-panel__head">
            <div>
              <h3>Live comparison report</h3>
              <p>
                Calculated from the current simulator controls at t = 0, so these ratios describe
                the starting setup. The simulator readouts above update with the running values as
                the objects move. Change a slider in the controls panel to update this report.
              </p>
            </div>
            <span className="graph-panel__badge">Start of run</span>
          </header>

          <div className="outcome-grid circular-outcome-grid">
            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Tangential speed</span>
                <span className="outcome-card__badge">v = rω</span>
              </div>
              <p className="outcome-card__main">
                {ratioSentence(live.a.speed, live.b.speed, 'tangential speed', 'm/s')}
              </p>
              <p className="outcome-card__detail">{speedDetail(live)}</p>
            </div>

            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Angular velocity</span>
                <span className="outcome-card__badge">|ω| = v / r</span>
              </div>
              <p className="outcome-card__main">
                {ratioSentence(live.a.angularSpeed, live.b.angularSpeed, 'angular speed', 'rad/s')}
              </p>
              <p className="outcome-card__detail">{angularDetail(live)}</p>
            </div>

            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Period</span>
                <span className="outcome-card__badge">T = 2πr / v</span>
              </div>
              <p className="outcome-card__main">
                {live.a.period !== null && live.b.period !== null
                  ? ratioSentence(live.a.period, live.b.period, 'period', 's')
                  : 'A period is undefined at zero speed.'}
              </p>
              <p className="outcome-card__detail">
                {pairDetail(
                  live.a.period === null ? '—' : `${formatNumber(live.a.period, 2)} s`,
                  live.b.period === null ? '—' : `${formatNumber(live.b.period, 2)} s`,
                )}
              </p>
            </div>

            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Frequency</span>
                <span className="outcome-card__badge">f = 1 / T</span>
              </div>
              <p className="outcome-card__main">
                {live.a.frequency !== null && live.b.frequency !== null
                  ? ratioSentence(live.a.frequency, live.b.frequency, 'frequency', 'Hz')
                  : 'A frequency is undefined at zero speed.'}
              </p>
              <p className="outcome-card__detail">
                {pairDetail(
                  live.a.frequency === null ? '—' : `${formatNumber(live.a.frequency, 2)} Hz`,
                  live.b.frequency === null ? '—' : `${formatNumber(live.b.frequency, 2)} Hz`,
                )}
              </p>
            </div>

            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Centripetal acceleration</span>
                <span className="outcome-card__badge">a_c = v² / r = rω²</span>
              </div>
              <p className="outcome-card__main">
                {ratioSentence(
                  live.a.centripetalAcceleration,
                  live.b.centripetalAcceleration,
                  'centripetal acceleration',
                  'm/s²',
                )}
              </p>
              <p className="outcome-card__detail">
                {pairDetail(
                  `${formatNumber(live.a.centripetalAcceleration, 2)} m/s²`,
                  `${formatNumber(live.b.centripetalAcceleration, 2)} m/s²`,
                )}
              </p>
            </div>

            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Centripetal force</span>
                <span className="outcome-card__badge">F_c = m a_c</span>
              </div>
              <p className="outcome-card__main">
                {ratioSentence(
                  live.a.centripetalForce,
                  live.b.centripetalForce,
                  'centripetal force',
                  'N',
                )}
              </p>
              <p className="outcome-card__detail">
                {pairDetail(
                  `${formatNumber(live.a.centripetalForce, 2)} N`,
                  `${formatNumber(live.b.centripetalForce, 2)} N`,
                )}
              </p>
            </div>
          </div>

          <div className="table-scroll">
            <table className="compare-table comparison-report__table">
              <caption>Current comparison setup at t = 0 s</caption>
              <thead>
                <tr>
                  <th scope="col">Quantity</th>
                  <th scope="col">Object A</th>
                  <th scope="col">Object B</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Mass, m (kg)</th>
                  <td>{formatNumber(live.a.mass, 2)}</td>
                  <td>{formatNumber(live.b.mass, 2)}</td>
                </tr>
                <tr>
                  <th scope="row">Radius, r (m)</th>
                  <td>{formatNumber(live.a.radius, 2)}</td>
                  <td>{formatNumber(live.b.radius, 2)}</td>
                </tr>
                <tr>
                  <th scope="row">Rotation direction</th>
                  <td>
                    {DIRECTION_LABEL[live.a.direction]} {DIRECTION_GLYPH[live.a.direction]}
                  </td>
                  <td>
                    {DIRECTION_LABEL[live.b.direction]} {DIRECTION_GLYPH[live.b.direction]}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Tangential speed, v (m/s)</th>
                  <td>{formatNumber(live.a.speed, 2)}</td>
                  <td>{formatNumber(live.b.speed, 2)}</td>
                </tr>
                <tr>
                  <th scope="row">Angular velocity, ω (rad/s)</th>
                  <td>{signedFixed(live.a.angularVelocity, 2)}</td>
                  <td>{signedFixed(live.b.angularVelocity, 2)}</td>
                </tr>
                <tr>
                  <th scope="row">Period, T (s)</th>
                  <td>{live.a.period === null ? '—' : formatNumber(live.a.period, 2)}</td>
                  <td>{live.b.period === null ? '—' : formatNumber(live.b.period, 2)}</td>
                </tr>
                <tr>
                  <th scope="row">Frequency, f (Hz)</th>
                  <td>{live.a.frequency === null ? '—' : formatNumber(live.a.frequency, 2)}</td>
                  <td>{live.b.frequency === null ? '—' : formatNumber(live.b.frequency, 2)}</td>
                </tr>
                <tr>
                  <th scope="row">Centripetal acceleration, a_c (m/s²)</th>
                  <td>{formatNumber(live.a.centripetalAcceleration, 2)}</td>
                  <td>{formatNumber(live.b.centripetalAcceleration, 2)}</td>
                </tr>
                <tr>
                  <th scope="row">Centripetal force, F_c (N)</th>
                  <td>{formatNumber(live.a.centripetalForce, 2)}</td>
                  <td>{formatNumber(live.b.centripetalForce, 2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="comparison-report__note">
            Both objects use the same equations v = rω, T = 2π / |ω|, f = 1 / T, a_c = v² / r = rω²
            and F_c = m a_c. Shared factors show up clearly: at the same speed, a smaller radius
            gives a larger a_c and F_c; at the same radius and speed, a larger mass gives the same
            a_c but a larger F_c; at the same radius and angular velocity, both objects have the
            same v and a_c, while F_c grows with mass.
          </p>
        </section>
      ) : (
        <section className="comparison-report comparison-report--off" aria-label="Comparison mode is off">
          <div className="comparison-report__prompt">
            <div>
              <h3>Comparison mode is off</h3>
              <p>
                The simulator above is running one object on one circular path. Turn on comparison
                mode to add Object B with its own mass, radius, tangential speed or angular
                velocity, and rotation direction — or load a preset above to compare two circular
                motions at once.
              </p>
            </div>
            <Button variant="primary" onClick={onEnableComparison}>
              Turn on comparison mode
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
