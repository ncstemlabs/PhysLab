import { useEffect, useRef } from 'react';
import { Button, SegmentedControl } from '../../../components/ui/Controls';
import { formatNumber } from '../../../lib/format';
import { useSimulatorKeys } from '../../../lib/useSimulatorKeys';
import { SIM_SPEEDS, type GravitySimConfig, type SimSpeed } from './config';
import { GravityGraphs } from './GravityGraphs';
import { Readouts } from './Readouts';
import { SimulationCanvas } from './SimulationCanvas';
import { SimulatorControls } from './SimulatorControls';
import { useGravitySimulation } from './useGravitySimulation';

interface GravitySimulatorProps {
  config: GravitySimConfig;
  onChange: (patch: Partial<GravitySimConfig>) => void;
  /** Increment to reset the run (used by the guided experiments). */
  resetSignal: number;
}

const STATUS_LABEL = {
  ready: 'Ready',
  running: 'Running',
  paused: 'Paused',
  landed: 'Landed',
} as const;

export function GravitySimulator({ config, onChange, resetSignal }: GravitySimulatorProps) {
  const sim = useGravitySimulation(config);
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
    isActive: () => {
      const rect = rootRef.current?.getBoundingClientRect();
      return rect ? rect.bottom > 0 && rect.top < window.innerHeight : false;
    },
  });

  return (
    <div className="sim" ref={rootRef}>
      <div className="sim__stage">
        <div className="stage-head">
          <div className="stage-head__title">
            <span className="stage-head__led" aria-hidden="true" />
            Free-fall chamber
          </div>
          <div className="stage-head__status">
            <span className={`status-dot status-dot--${sim.status}`} aria-hidden="true" />
            {STATUS_LABEL[sim.status]}
          </div>
        </div>
        <SimulationCanvas bodies={sim.bodies} shape={config.shape} />
        <div className="stage-foot">
          <div className="stage__legend">
            {sim.bodies.map((body) => (
              <span key={body.id} className="stage__legend-item">
                <span className="stage__swatch" style={{ background: body.color }} />
                {body.label} · {formatNumber(body.config.mass, 1)} kg
              </span>
            ))}
          </div>
          <span className="stage-foot__meta">Ideal free fall · dots every 0.2 s</span>
        </div>
      </div>

      <div className="transport">
        <div className="transport__buttons">
          <Button
            variant="primary"
            onClick={running ? sim.pause : sim.play}
            ariaLabel={running ? 'Pause simulation' : 'Play simulation'}
            title={`${running ? 'Pause' : sim.status === 'landed' ? 'Run again' : 'Play'} (Space)`}
            keyshortcuts="Space"
          >
            <span aria-hidden="true">{running ? '❚❚' : '▶'}</span>
            {running ? 'Pause' : sim.status === 'landed' ? 'Run again' : 'Play'}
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
            <kbd>R</kbd> Reset
          </span>
        </div>
        <p className="sr-only" role="status">
          {STATUS_LABEL[sim.status]}.
        </p>
      </div>

      <div className="sim__readouts">
        <Readouts sim={sim} gravity={config.gravity} comparison={config.comparison} />
      </div>

      <div className="sim__graphs">
        <GravityGraphs bodies={sim.bodies} time={sim.time} endTime={sim.endTime} />
      </div>

      <aside className="sim__panel">
        <SimulatorControls config={config} onChange={onChange} />
      </aside>
    </div>
  );
}
