import { LineGraph, type GraphSeries } from '../../../components/ui/Graph';
import { sampleFall } from '../../../physics/gravity';
import type { SimulatedBody } from './useGravitySimulation';

interface GravityGraphsProps {
  bodies: SimulatedBody[];
  time: number;
  endTime: number;
}

const SAMPLES = 80;

export function GravityGraphs({ bodies, time, endTime }: GravityGraphsProps) {
  const finiteEnd = Number.isFinite(endTime) && endTime > 0 ? endTime : 5;
  const build = (pick: (body: SimulatedBody, t: number) => number): GraphSeries[] =>
    bodies.map((body) => ({
      label: body.label,
      color: body.color,
      points: Array.from({ length: SAMPLES + 1 }, (_, index) => {
        const t = (finiteEnd / SAMPLES) * index;
        return { x: t, y: pick(body, t) };
      }),
    }));
  const marker = Math.min(time, finiteEnd);

  return (
    <section className="graph-panel" aria-label="Free-fall graphs">
      <header className="graph-panel__head">
        <div>
          <h3>Live graphs</h3>
          <p>Analytic curves from the same equations that drive the fall. Hover or focus a graph, then use ← → to inspect values.</p>
        </div>
        <span className="graph-panel__badge">Analytic</span>
      </header>
      <div className="graph-grid graph-grid--two">
        <LineGraph
          title="Height vs. time"
          xLabel="t (s)"
          yLabel="h (m)"
          series={build((body, t) => sampleFall(t, body.conditions).height)}
          xMax={finiteEnd}
          markerX={marker}
          minY={0}
          seriesNoun="objects"
        />
        <LineGraph
          title="Velocity vs. time"
          xLabel="t (s)"
          yLabel="v (m/s)"
          series={build((body, t) => sampleFall(t, body.conditions).speed)}
          xMax={finiteEnd}
          markerX={marker}
          minY={0}
          seriesNoun="objects"
        />
      </div>
    </section>
  );
}
