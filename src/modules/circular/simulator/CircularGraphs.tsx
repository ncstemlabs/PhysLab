import { useState } from 'react';
import { LineGraph, type GraphSeries } from '../../../components/ui/Graph';
import type { CircularState } from '../../../physics/circular';
import type { CircularSimConfig } from './config';
import type { CircularSimulation } from './useCircularSimulation';

type GraphView = 'all' | 'theta' | 'omega' | 'ac' | 'fc';

const VIEW_OPTIONS: readonly { value: GraphView; label: string }[] = [
  { value: 'all', label: 'All four' },
  { value: 'theta', label: 'θ–t' },
  { value: 'omega', label: 'ω–t' },
  { value: 'ac', label: 'a_c–t' },
  { value: 'fc', label: 'F_c–t' },
];

interface CircularGraphsProps {
  config: CircularSimConfig;
  sim: CircularSimulation;
}

/**
 * Four synchronised graphs built from the recorded simulation samples:
 * angular position, angular velocity, centripetal acceleration and
 * centripetal force. The force graph multiplies each recorded centripetal
 * acceleration by the object's current mass, so a mass change is reflected
 * at once even though it does not reset the run.
 */
export function CircularGraphs({ config, sim }: CircularGraphsProps) {
  const [view, setView] = useState<GraphView>('all');
  const xMax = Math.max(config.duration, 1);

  const build = (pick: (sample: CircularState, mass: number) => number): GraphSeries[] =>
    sim.objects.map((object) => ({
      label: object.meta.label,
      color: object.meta.color,
      points: object.history.map((sample) => ({ x: sample.t, y: pick(sample, object.params.mass) })),
    }));

  const thetaSeries = build((sample) => sample.angularDisplacement);
  const omegaSeries = build((sample) => sample.angularVelocity);
  const acSeries = build((sample) => sample.centripetalAcceleration);
  const fcSeries = build((sample, mass) => sample.centripetalAcceleration * mass);

  const showTheta = view === 'all' || view === 'theta';
  const showOmega = view === 'all' || view === 'omega';
  const showAc = view === 'all' || view === 'ac';
  const showFc = view === 'all' || view === 'fc';
  const singleView = view !== 'all';

  return (
    <section className="graph-panel circular-graphs motion-graphs" aria-label="Live circular motion graphs">
      <header className="graph-panel__head">
        <div>
          <h3>Live graphs</h3>
          <p>
            Recorded from the simulation as it runs. Hover or tap a graph to inspect values, or focus
            it and use ← →. All four graphs share the same time axis and playhead.
          </p>
        </div>
        <span className="graph-panel__badge">Recorded live</span>
      </header>

      <div className="graph-tabs" role="group" aria-label="Choose which circular motion graphs to show">
        {VIEW_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`graph-tab${view === option.value ? ' is-active' : ''}`}
            aria-pressed={view === option.value}
            onClick={() => setView(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className={`graph-grid graph-grid--two circular-graph-grid${singleView ? ' graph-grid--single' : ''}`}>
        {showTheta ? (
          <LineGraph
            title="Angular position vs. time"
            xLabel="t (s)"
            yLabel="θ (rad)"
            series={thetaSeries}
            xMax={xMax}
            markerX={sim.time}
            seriesNoun="objects"
            emptyLabel="Press play to record data."
          />
        ) : null}
        {showOmega ? (
          <LineGraph
            title="Angular velocity vs. time"
            xLabel="t (s)"
            yLabel="ω (rad/s)"
            series={omegaSeries}
            xMax={xMax}
            markerX={sim.time}
            seriesNoun="objects"
            emptyLabel="Press play to record data."
          />
        ) : null}
        {showAc ? (
          <LineGraph
            title="Centripetal acceleration vs. time"
            xLabel="t (s)"
            yLabel="a_c (m/s²)"
            series={acSeries}
            xMax={xMax}
            markerX={sim.time}
            minY={0}
            seriesNoun="objects"
            emptyLabel="Press play to record data."
          />
        ) : null}
        {showFc ? (
          <LineGraph
            title="Centripetal force vs. time"
            xLabel="t (s)"
            yLabel="F_c (N)"
            series={fcSeries}
            xMax={xMax}
            markerX={sim.time}
            minY={0}
            seriesNoun="objects"
            emptyLabel="Press play to record data."
          />
        ) : null}
      </div>
    </section>
  );
}
