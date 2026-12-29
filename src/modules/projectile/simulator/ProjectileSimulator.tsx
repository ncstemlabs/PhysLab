import { useEffect, useRef, useState } from 'react';
import { Button, SegmentedControl } from '../../../components/ui/Controls';
import { formatNumber } from '../../../lib/format';
import { useSimulatorKeys } from '../../../lib/useSimulatorKeys';
import {
  DEFAULT_VIEW,
  SIM_SPEEDS,
  VECTOR_COLORS,
  VIEW_TOGGLES,
  angleText,
  type ProjectileSimConfig,
  type SimSpeed,
  type ViewOptions,
} from './config';
import { ProjectileCanvas } from './ProjectileCanvas';
import { ProjectileControls } from './ProjectileControls';
import { ProjectileGraphs } from './ProjectileGraphs';
import { ProjectileReadouts } from './ProjectileReadouts';
import { useProjectileSimulation } from './useProjectileSimulation';

interface ProjectileSimulatorProps {
  config: ProjectileSimConfig;
  onChange: (patch: Partial<ProjectileSimConfig>) => void;
  onScenario: (config: ProjectileSimConfig) => void;
  /** Increment to reset the run (used by the guided experiments). */
  resetSignal: number;
}

const STATUS_LABEL = {
  ready: 'Ready',
  running: 'Running',
  paused: 'Paused',
  landed: 'Landed',
} as const;

export function ProjectileSimulator({
  config,
  onChange,
  onScenario,
  resetSignal,
}: ProjectileSimulatorProps) {
  const sim = useProjectileSimulation(config);
  const [view, setView] = useState<ViewOptions>(DEFAULT_VIEW);
  const running = sim.status === 'running';
  const reset = sim.reset;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (resetSignal === 0) return;
    reset();
  }, [resetSignal, reset]);

  useSimulatorKeys({
    onToggle: running ? sim.pause : sim.play,
    onReset: sim.reset,
    onStep: running ? undefined : sim.step,
    isActive: () => {
      const rect = rootRef.current?.getBoundingClientRect();
      return rect ? rect.bottom > 0 && rect.top < window.innerHeight : false;
    },
  });

  const toggleView = (key: keyof ViewOptions) => {
    setView((current) => ({ ...current, [key]: !current[key] }));
  };

  const anyReference = sim.launches.some((launch) => launch.reference !== null);
  const primaryLabel = running
    ? 'Pause'
    : sim.status === 'landed'
      ? 'Replay'
      : sim.status === 'paused'
        ? 'Resume'
        : 'Play';

  return (
    <div className="sim sim--projectile" ref={rootRef}>
      <div className="sim__stage">
        <div className="stage-head">
          <div className="stage-head__title">
            <span className="stage-head__led" aria-hidden="true" />
            Projectile launcher
          </div>
          <div className="stage-head__status">
            <span className={`status-dot status-dot--${sim.status}`} aria-hidden="true" />
            {STATUS_LABEL[sim.status]}
          </div>
        </div>
        <ProjectileCanvas
          launches={sim.launches}
          time={sim.time}
          view={view}
          comparison={config.comparison}
        />
        <div className="stage-foot stage-foot--projectile">
          <div className="stage__legend">
            {sim.launches.map((launch) => (
              <span key={launch.id} className="stage__legend-item">
                <span className="stage__swatch" style={{ background: launch.color }} />
                {launch.label} · {formatNumber(launch.config.speed, 1)} m/s ·{' '}
                {angleText(launch.config.angle)}° · {formatNumber(launch.config.height, 1)} m
              </span>
            ))}
          </div>
          <div className="vector-legend" aria-label="Vector colours">
            <span>
              <i style={{ background: VECTOR_COLORS.vx }} />
              vx horizontal
            </span>
            <span>
              <i style={{ background: VECTOR_COLORS.vy }} />
              vy vertical
            </span>
            <span>
              <i style={{ background: VECTOR_COLORS.velocity }} />
              v resultant
            </span>
            <span>
              <i style={{ background: VECTOR_COLORS.gravity }} />
              g gravity
            </span>
            {anyReference ? (
              <span>
                <i className="vector-legend__dash" />
                dashed · no drag
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="view-bar" role="group" aria-label="Display options">
        <span className="view-bar__label">Display</span>
        <div className="view-bar__chips">
          {VIEW_TOGGLES.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`view-chip${view[item.key] ? ' is-on' : ''}`}
              aria-pressed={view[item.key]}
              aria-label={item.name}
              title={`${view[item.key] ? 'Hide' : 'Show'} ${item.name.toLowerCase()}`}
              onClick={() => toggleView(item.key)}
            >
              <i style={{ background: item.color }} aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="transport">
        <div className="transport__buttons">
          <Button
            variant="primary"
            onClick={running ? sim.pause : sim.play}
            ariaLabel={`${primaryLabel} simulation`}
            title={`${primaryLabel} (Space)`}
            keyshortcuts="Space"
          >
            <span aria-hidden="true">{running ? '❚❚' : '▶'}</span>
            {primaryLabel}
          </Button>
          <Button
            onClick={sim.step}
            disabled={running}
            ariaLabel="Step forward 0.1 seconds"
            title="Step forward 0.1 s (S)"
            keyshortcuts="S"
          >
            Step +0.1 s
          </Button>
          <Button onClick={sim.reset} title="Reset (R)" keyshortcuts="R">
            Reset
          </Button>
          <Button onClick={sim.restart}>Restart</Button>
        </div>
        <div className="transport__speed">
          <SegmentedControl<SimSpeed>
            label="Playback speed"
            options={SIM_SPEEDS.map((value) => ({ value, label: `${value}×` }))}
            value={sim.speed}
            onChange={sim.setSpeed}
          />
        </div>
        <div className="transport__hints" aria-hidden="true">
          <span>
            <kbd>Space</kbd> Play / pause
          </span>
          <span>
            <kbd>S</kbd> Step
          </span>
          <span>
            <kbd>R</kbd> Reset
          </span>
        </div>
        <p className="sr-only" role="status">
          {STATUS_LABEL[sim.status]}.
        </p>
      </div>

      <div className="sim__readouts">
        <ProjectileReadouts sim={sim} />
      </div>

      <div className="sim__graphs">
        <ProjectileGraphs launches={sim.launches} time={sim.time} endTime={sim.endTime} />
      </div>

      <aside className="sim__panel">
        <ProjectileControls config={config} onChange={onChange} onScenario={onScenario} />
      </aside>
    </div>
  );
}
