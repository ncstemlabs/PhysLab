import { useEffect, useRef } from 'react';
import { Button, SegmentedControl } from '../../../components/ui/Controls';
import { formatNumber } from '../../../lib/format';
import { useSimulatorKeys } from '../../../lib/useSimulatorKeys';
import { SIM_SPEEDS, type InertiaSimConfig, type SimSpeed } from './config';
import { InertiaCanvas } from './InertiaCanvas';
import { InertiaControls } from './InertiaControls';
import { InertiaReadouts } from './InertiaReadouts';
import { MotionGraphs } from './MotionGraphs';
import { useInertiaSimulation } from './useInertiaSimulation';

interface InertiaSimulatorProps {
  config: InertiaSimConfig;
  onChange: (patch: Partial<InertiaSimConfig>) => void;
  onScenario: (config: InertiaSimConfig) => void;
  /** Increment to reset the run (used by scenarios and experiments). */
  resetSignal: number;
}

const STATUS_LABEL = {
  ready: 'Ready',
  running: 'Running',
  paused: 'Paused',
} as const;

export function InertiaSimulator({
  config,
  onChange,
  onScenario,
  resetSignal,
}: InertiaSimulatorProps) {
  const sim = useInertiaSimulation(config);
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

  return (
    <div className="sim" ref={rootRef}>
      <div className="sim__stage">
        <div className="stage-head">
          <div className="stage-head__title">
            <span className="stage-head__led" aria-hidden="true" />
            Horizontal track
          </div>
          <div className="stage-head__status">
            <span className={`status-dot status-dot--${sim.status}`} aria-hidden="true" />
            {STATUS_LABEL[sim.status]}
          </div>
        </div>
        <InertiaCanvas carts={sim.carts} comparison={config.comparison} />
        <div className="stage-foot stage-foot--inertia">
          <div className="stage__legend">
            {sim.carts.map((cart) => (
              <span key={cart.id} className="stage__legend-item">
                <span className="stage__swatch" style={{ background: cart.color }} />
                {cart.label} · {formatNumber(cart.mass, 1)} kg
              </span>
            ))}
          </div>
          <div className="vector-legend" aria-label="Vector colours">
            <span>
              <i style={{ background: 'var(--amber)' }} />
              Applied force
            </span>
            <span>
              <i style={{ background: 'var(--red)' }} />
              Friction
            </span>
            <span>
              <i style={{ background: 'var(--cyan)' }} />
              Velocity
            </span>
            <span>
              <i style={{ background: 'var(--green)' }} />
              Net force
            </span>
          </div>
        </div>
      </div>

      <div className="transport">
        <div className="transport__buttons">
          <Button
            variant="primary"
            onClick={running ? sim.pause : sim.play}
            ariaLabel={running ? 'Pause simulation' : 'Play simulation'}
            title={`${running ? 'Pause' : sim.status === 'paused' ? 'Resume' : 'Play'} (Space)`}
            keyshortcuts="Space"
          >
            <span aria-hidden="true">{running ? '❚❚' : '▶'}</span>
            {running ? 'Pause' : sim.status === 'paused' ? 'Resume' : 'Play'}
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
        <InertiaReadouts sim={sim} />
      </div>

      <div className="sim__graphs">
        <MotionGraphs carts={sim.carts} time={sim.time} />
      </div>

      <aside className="sim__panel">
        <InertiaControls config={config} onChange={onChange} onScenario={onScenario} />
      </aside>
    </div>
  );
}
