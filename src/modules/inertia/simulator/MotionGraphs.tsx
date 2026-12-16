import { LineGraph, type GraphSeries } from '../../../components/ui/Graph';
import type { InertiaSample, SimulatedCart } from './useInertiaSimulation';

interface MotionGraphsProps {
  carts: SimulatedCart[];
  time: number;
}

export function MotionGraphs({ carts, time }: MotionGraphsProps) {
  const xMax = Math.max(4, time);
  const build = (pick: (sample: InertiaSample) => number): GraphSeries[] =>
    carts.map((cart) => ({
      label: cart.label,
      color: cart.color,
      points: cart.history.map((sample) => ({ x: sample.t, y: pick(sample) })),
    }));

  return (
    <section className="graph-panel" aria-label="Live motion graphs">
      <header className="graph-panel__head">
        <div>
          <h3>Live graphs</h3>
          <p>Every line comes from the simulation samples. Hover or focus a graph, then use ← → to inspect values.</p>
        </div>
        <span className="graph-panel__badge">Recorded live</span>
      </header>
      <div className="graph-grid">
        <LineGraph
          title="Position vs. time"
          xLabel="t (s)"
          yLabel="x (m)"
          series={build((sample) => sample.x)}
          xMax={xMax}
          markerX={time}
        />
        <LineGraph
          title="Velocity vs. time"
          xLabel="t (s)"
          yLabel="v (m/s)"
          series={build((sample) => sample.v)}
          xMax={xMax}
          markerX={time}
        />
        <LineGraph
          title="Acceleration vs. time"
          xLabel="t (s)"
          yLabel="a (m/s²)"
          series={build((sample) => sample.a)}
          xMax={xMax}
          markerX={time}
        />
      </div>
    </section>
  );
}
