import { useState } from 'react';
import { LineGraph, type GraphSeries } from '../../../components/ui/Graph';
import type { MotionSample } from '../../../physics/motion';
import type { MotionSimConfig } from './config';
import type { MotionSimulation } from './useMotionSimulation';

type GraphView = 'all' | 'x' | 'v' | 'a';

const VIEW_OPTIONS: readonly { value: GraphView; label: string }[] = [
  { value: 'all', label: 'All three' },
  { value: 'x', label: 'x–t' },
  { value: 'v', label: 'v–t' },
  { value: 'a', label: 'a–t' },
];

interface MotionGraphsProps {
  config: MotionSimConfig;
  sim: MotionSimulation;
}

/**
 * Three synchronised graphs (position, velocity, acceleration) built from the
 * recorded simulation samples of the active object or objects.
 */
export function MotionGraphs({ config, sim }: MotionGraphsProps) {
  const [view, setView] = useState<GraphView>('all');
  const xMax = Math.max(config.duration, 1);

  const build = (pick: (sample: MotionSample) => number): GraphSeries[] =>
    sim.objects.map((object) => ({
      label: object.meta.label,
      color: object.meta.color,
      points: object.history.map((sample) => ({ x: sample.t, y: pick(sample) })),
    }));

  const positionSeries = build((sample) => sample.x);
  const velocitySeries = build((sample) => sample.v);
  const accelerationSeries = build((sample) => sample.a);

  const showX = view === 'all' || view === 'x';
  const showV = view === 'all' || view === 'v';
  const showA = view === 'all' || view === 'a';
  const singleView = view !== 'all';

  return (
    <section className="graph-panel motion-graphs" aria-label="Live motion graphs">
      <header className="graph-panel__head">
        <div>
          <h3>Live graphs</h3>
          <p>
            Recorded from the simulation as it runs. Hover or tap a graph to inspect values, or focus
            it and use ← →.
          </p>
        </div>
        <span className="graph-panel__badge">Recorded live</span>
      </header>

      <div className="graph-tabs" role="group" aria-label="Choose which motion graphs to show">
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

      <div className={`graph-grid${singleView ? ' graph-grid--single' : ''}`}>
        {showX ? (
          <LineGraph
            title="Position vs. time"
            xLabel="t (s)"
            yLabel="x (m)"
            series={positionSeries}
            xMax={xMax}
            markerX={sim.time}
            seriesNoun="objects"
            emptyLabel="Press play to record data."
          />
        ) : null}
        {showV ? (
          <LineGraph
            title="Velocity vs. time"
            xLabel="t (s)"
            yLabel="v (m/s)"
            series={velocitySeries}
            xMax={xMax}
            markerX={sim.time}
            seriesNoun="objects"
            emptyLabel="Press play to record data."
          />
        ) : null}
        {showA ? (
          <LineGraph
            title="Acceleration vs. time"
            xLabel="t (s)"
            yLabel="a (m/s²)"
            series={accelerationSeries}
            xMax={xMax}
            markerX={sim.time}
            seriesNoun="objects"
            emptyLabel="Press play to record data."
          />
        ) : null}
      </div>
    </section>
  );
}
