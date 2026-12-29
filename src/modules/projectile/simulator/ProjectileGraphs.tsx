import { LineGraph, type GraphSeries } from '../../../components/ui/Graph';
import type { ProjectileLaunch } from './useProjectileSimulation';

interface ProjectileGraphsProps {
  launches: ProjectileLaunch[];
  time: number;
  endTime: number;
}

const SAMPLES = 90;

export function ProjectileGraphs({ launches, time, endTime }: ProjectileGraphsProps) {
  const xMax = Math.max(endTime, 0.1);
  const anyDrag = launches.some(
    (launch) => launch.conditions.airResistance && launch.conditions.drag > 0,
  );

  const build = (pick: (launch: ProjectileLaunch, t: number) => number): GraphSeries[] =>
    launches.map((launch) => {
      const flight = Math.min(Math.max(launch.summary.flightTime, 0.0001), xMax);
      return {
        label: launch.label,
        color: launch.color,
        points: Array.from({ length: SAMPLES + 1 }, (_, index) => {
          const t = (flight / SAMPLES) * index;
          return { x: t, y: pick(launch, t) };
        }),
      };
    });

  const marker = Math.min(time, xMax);

  return (
    <section className="graph-panel" aria-label="Projectile graphs">
      <header className="graph-panel__head">
        <div>
          <h3>Live graphs</h3>
          <p>
            Curves come from the same trajectory model that drives the launch. Hover or focus a
            graph, then use ← → to inspect values.
          </p>
        </div>
        <span className="graph-panel__badge">{anyDrag ? 'RK4 model' : 'Analytic'}</span>
      </header>
      <div className="graph-grid">
        <LineGraph
          title="Height vs. time"
          xLabel="t (s)"
          yLabel="y (m)"
          series={build((launch, t) => launch.trajectory.at(t).y)}
          xMax={xMax}
          markerX={marker}
          minY={0}
          seriesNoun="launches"
        />
        <LineGraph
          title="Horizontal velocity vs. time"
          xLabel="t (s)"
          yLabel="vx (m/s)"
          series={build((launch, t) => launch.trajectory.at(t).vx)}
          xMax={xMax}
          markerX={marker}
          minY={0}
          seriesNoun="launches"
        />
        <LineGraph
          title="Vertical velocity vs. time"
          xLabel="t (s)"
          yLabel="vy (m/s)"
          series={build((launch, t) => launch.trajectory.at(t).vy)}
          xMax={xMax}
          markerX={marker}
          seriesNoun="launches"
        />
      </div>
    </section>
  );
}
