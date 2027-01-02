import { useMemo } from 'react';
import { Button } from '../../components/ui/Controls';
import { formatNumber, signedFixed } from '../../lib/format';
import {
  analyzeMeeting,
  directionChange,
  motionStateAt,
  timeToReachPosition,
  type MotionParams,
} from '../../physics/motion';
import {
  COMPARISON_PRESETS,
  MOTION_OBJECTS,
  type MotionSimConfig,
} from './simulator/config';
import { meetingSentence, meetingSummary } from './simulator/labels';

interface MotionComparisonProps {
  config: MotionSimConfig;
  /** Load a comparison setup into the simulator and run it. */
  onLoad: (config: MotionSimConfig) => void;
  /** Switch the current simulator setup to comparison mode without running. */
  onEnableComparison: () => void;
}

interface RaceResult {
  text: string;
  timeA: number | null;
  timeB: number | null;
}

function raceResult(a: MotionParams, b: MotionParams, destination: number, duration: number): RaceResult {
  const reachable = (value: number | null): value is number =>
    value !== null && value <= duration + 1e-9;
  const rawA = timeToReachPosition(a, destination);
  const rawB = timeToReachPosition(b, destination);
  const timeA = reachable(rawA) ? rawA : null;
  const timeB = reachable(rawB) ? rawB : null;

  if (timeA !== null && timeB !== null) {
    if (Math.abs(timeA - timeB) <= 1e-6) {
      return {
        text:
          timeA <= 1e-9
            ? 'Both objects start at the destination.'
            : `Tie: both arrive at t = ${timeA.toFixed(2)} s.`,
        timeA,
        timeB,
      };
    }
    return {
      text:
        timeA < timeB
          ? `Object A arrives first at t = ${timeA.toFixed(2)} s.`
          : `Object B arrives first at t = ${timeB.toFixed(2)} s.`,
      timeA,
      timeB,
    };
  }
  if (timeA !== null) {
    return { text: `Only Object A reaches the destination, at t = ${timeA.toFixed(2)} s.`, timeA, timeB };
  }
  if (timeB !== null) {
    return { text: `Only Object B reaches the destination, at t = ${timeB.toFixed(2)} s.`, timeA, timeB };
  }
  return { text: 'Neither object reaches the destination during this run.', timeA, timeB };
}

function timeLabel(value: number | null): string {
  return value === null ? 'not reached' : `t = ${value.toFixed(2)} s`;
}

export function MotionComparison({ config, onLoad, onEnableComparison }: MotionComparisonProps) {
  const presetMeetings = useMemo(
    () =>
      COMPARISON_PRESETS.map((preset) =>
        analyzeMeeting(preset.config.a, preset.config.b, preset.config.duration),
      ),
    [],
  );

  const live = useMemo(() => {
    if (!config.comparison) return null;
    const meeting = analyzeMeeting(config.a, config.b, config.duration);
    const turnA = directionChange(config.a, config.duration);
    const turnB = directionChange(config.b, config.duration);
    const race = raceResult(config.a, config.b, config.destination, config.duration);
    const endA = motionStateAt(config.a, config.duration);
    const endB = motionStateAt(config.b, config.duration);
    return { meeting, turnA, turnB, race, endA, endB };
  }, [config.a, config.b, config.comparison, config.destination, config.duration]);

  return (
    <div className="motion-comparison">
      <div className="comparison-presets">
        <div className="comparison-presets__head">
          <h3>Comparison presets</h3>
          <p>
            Each card loads both objects into the simulator above and starts the run. The meeting
            line is solved from x_A(t) = x_B(t) over the whole run, not canned text.
          </p>
        </div>
        <div className="comparison-preset-grid">
          {COMPARISON_PRESETS.map((preset, index) => {
            const meeting = presetMeetings[index];
            return (
              <article className="comparison-preset" key={preset.id}>
                <header className="comparison-preset__head">
                  <h4>{preset.label}</h4>
                  <span>{formatNumber(preset.config.duration, 0)} s</span>
                </header>
                <p className="comparison-preset__hint">{preset.hint}</p>
                <dl className="comparison-preset__rows">
                  {MOTION_OBJECTS.map((meta) => {
                    const object = preset.config[meta.id === 'A' ? 'a' : 'b'];
                    return (
                      <div key={meta.id}>
                        <dt>
                          <span className="meta-dot" style={{ background: meta.color }} aria-hidden="true" />
                          {meta.label}
                        </dt>
                        <dd>
                          x₀ {signedFixed(object.initialPosition, 0)} m · v₀{' '}
                          {signedFixed(object.initialVelocity, 1)} m/s · a{' '}
                          {signedFixed(object.acceleration, 1)} m/s²
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                <p className="comparison-preset__result">{meetingSummary(meeting)}</p>
                <Button
                  variant={index === COMPARISON_PRESETS.length - 1 ? 'primary' : 'secondary'}
                  onClick={() => onLoad(preset.config)}
                  ariaLabel={`Load and run comparison preset: ${preset.label}`}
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
                Calculated from the current simulator controls for the whole{' '}
                {formatNumber(config.duration, 1)} s run. Change a slider above to update it; the
                destination slider does not reset the run.
              </p>
            </div>
            <span className="graph-panel__badge">Whole run</span>
          </header>

          <div className="outcome-grid">
            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Meeting</span>
                <span className="outcome-card__badge">
                  {live.meeting.kind === 'never'
                    ? 'Never'
                    : live.meeting.kind === 'always'
                      ? 'Together'
                      : live.meeting.kind === 'once'
                        ? 'One meeting'
                        : 'Two meetings'}
                </span>
              </div>
              <p className="outcome-card__main">{meetingSentence(live.meeting)}</p>
              <p className="outcome-card__detail">
                Solve x_A(t) = x_B(t) on 0 ≤ t ≤ {formatNumber(config.duration, 2)} s.
              </p>
            </div>

            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Destination race</span>
                <span className="outcome-card__badge">x = {formatNumber(config.destination, 1)} m</span>
              </div>
              <p className="outcome-card__main">{live.race.text}</p>
              <p className="outcome-card__detail">
                A: {timeLabel(live.race.timeA)} · B: {timeLabel(live.race.timeB)}
              </p>
            </div>

            <div className="outcome-card">
              <div className="outcome-card__head">
                <span>Direction changes</span>
                <span className="outcome-card__badge">
                  {live.turnA || live.turnB ? 'Reversal' : 'None'}
                </span>
              </div>
              {live.turnA || live.turnB ? (
                <ul className="outcome-turns">
                  {MOTION_OBJECTS.map((meta) => {
                    const turn = meta.id === 'A' ? live.turnA : live.turnB;
                    return (
                      <li key={meta.id}>
                        <span className="meta-dot" style={{ background: meta.color }} aria-hidden="true" />
                        <span>
                          <strong>{meta.label}:</strong>{' '}
                          {turn
                            ? `turns at t = ${turn.time.toFixed(2)} s, x = ${turn.position.toFixed(2)} m`
                            : 'no direction change during this run'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <>
                  <p className="outcome-card__main">No direction changes during this run.</p>
                  <p className="outcome-card__detail">
                    Both velocities keep their sign (or stay zero) from start to finish.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="table-scroll">
            <table className="compare-table comparison-report__table">
              <caption>
                Whole-run comparison at t = {formatNumber(config.duration, 2)} s
              </caption>
              <thead>
                <tr>
                  <th scope="col">Quantity</th>
                  <th scope="col">Object A</th>
                  <th scope="col">Object B</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Initial position x₀ (m)</th>
                  <td>{signedFixed(config.a.initialPosition)}</td>
                  <td>{signedFixed(config.b.initialPosition)}</td>
                </tr>
                <tr>
                  <th scope="row">Initial velocity v₀ (m/s)</th>
                  <td>{signedFixed(config.a.initialVelocity)}</td>
                  <td>{signedFixed(config.b.initialVelocity)}</td>
                </tr>
                <tr>
                  <th scope="row">Acceleration a (m/s²)</th>
                  <td>{signedFixed(config.a.acceleration)}</td>
                  <td>{signedFixed(config.b.acceleration)}</td>
                </tr>
                <tr>
                  <th scope="row">Final position x(T) (m)</th>
                  <td>{signedFixed(live.endA.x)}</td>
                  <td>{signedFixed(live.endB.x)}</td>
                </tr>
                <tr>
                  <th scope="row">Displacement Δx (m)</th>
                  <td>{signedFixed(live.endA.displacement)}</td>
                  <td>{signedFixed(live.endB.displacement)}</td>
                </tr>
                <tr>
                  <th scope="row">Total distance (m)</th>
                  <td>{formatNumber(live.endA.distance)}</td>
                  <td>{formatNumber(live.endB.distance)}</td>
                </tr>
                <tr>
                  <th scope="row">Final velocity v(T) (m/s)</th>
                  <td>{signedFixed(live.endA.v)}</td>
                  <td>{signedFixed(live.endB.v)}</td>
                </tr>
                <tr>
                  <th scope="row">Average velocity (m/s)</th>
                  <td>
                    {live.endA.averageVelocity === null
                      ? '—'
                      : signedFixed(live.endA.averageVelocity)}
                  </td>
                  <td>
                    {live.endB.averageVelocity === null
                      ? '—'
                      : signedFixed(live.endB.averageVelocity)}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Average speed (m/s)</th>
                  <td>
                    {live.endA.averageSpeed === null ? '—' : formatNumber(live.endA.averageSpeed)}
                  </td>
                  <td>
                    {live.endB.averageSpeed === null ? '—' : formatNumber(live.endB.averageSpeed)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="comparison-report__note">
            Meeting positions and times come from solving the difference of the two position
            quadratics. Destination times come from solving x(t) = destination for each object and
            keeping the earliest time inside the run. A dash means the average is undefined at
            Δt = 0.
          </p>
        </section>
      ) : (
        <section className="comparison-report comparison-report--off" aria-label="Comparison mode is off">
          <div className="comparison-report__prompt">
            <div>
              <h3>Comparison mode is off</h3>
              <p>
                The simulator above is running one object. Turn on comparison mode to add Object B
                with its own initial position, initial velocity and acceleration, or load a preset
                above to see two objects on the same track.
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
