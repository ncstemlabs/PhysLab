import { useEffect, useRef } from 'react';
import { Button, SegmentedControl } from '../../../components/ui/Controls';
import { formatNumber } from '../../../lib/format';
import { useSimulatorKeys } from '../../../lib/useSimulatorKeys';
import { SIM_SPEEDS, type CollisionSimConfig, type SimSpeed } from './config';
import { CollisionCanvas } from './CollisionCanvas';
import { CollisionControls } from './CollisionControls';
import { CollisionReadouts } from './CollisionReadouts';
import { CollisionVisuals } from './CollisionVisuals';
import { VECTOR_COLORS } from './render';
import { useCollisionSimulation, type CollisionStatus } from './useCollisionSimulation';

interface CollisionSimulatorProps {
  config: CollisionSimConfig;
  onChange: (patch: Partial<CollisionSimConfig>) => void;
  onScenario: (config: CollisionSimConfig) => void;
  /** Increment to reset the run. */
  resetSignal: number;
  /** Increment to reset and immediately start the run. */
  runSignal: number;
}

const STATUS_LABEL: Record<CollisionStatus, string> = {
  ready: 'Ready',
  running: 'Running',
  paused: 'Paused',
  complete: 'Complete',
};

const SPEED_OPTIONS = SIM_SPEEDS.map((value) => ({
  value,
  label: value === 0.25 ? '0.25× slow' : `${value}×`,
  hint: value === 0.25 ? 'Slow motion: examine the collision in detail' : `Run at ${value} times normal speed`,
}));

export function CollisionSimulator({
  config,
  onChange,
  onScenario,
  resetSignal,
  runSignal,
}: CollisionSimulatorProps) {
  const sim = useCollisionSimulation(config);
  const running = sim.status === 'running';
  const reset = sim.reset;
  const replay = sim.replay;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (resetSignal === 0) return;
    reset();
  }, [resetSignal, reset]);

  useEffect(() => {
    if (runSignal === 0) return;
    replay();
  }, [runSignal, replay]);

  useSimulatorKeys({
    onToggle: running ? sim.pause : sim.play,
    onReset: sim.reset,
    onStep: running || sim.status === 'complete' ? undefined : sim.step,
    isActive: () => {
      const rect = rootRef.current?.getBoundingClientRect();
      return rect ? rect.bottom > 0 && rect.top < window.innerHeight : false;
    },
  });

  const primaryLabel = running
    ? 'Pause'
    : sim.status === 'complete'
      ? 'Replay'
      : sim.status === 'paused'
        ? 'Resume'
        : 'Play';
  const canStep = !running && sim.status !== 'complete';
  const phaseText = sim.snapshot.collided
    ? 'After impact.'
    : sim.scenario.willCollide
      ? 'Before impact.'
      : 'No collision predicted.';

  return (
    <div className="sim sim--collisions" ref={rootRef}>
      <div className="sim__stage">
        <div className="stage-head">
          <div className="stage-head__title">
            <span className="stage-head__led" aria-hidden="true" />
            Collision track
          </div>
          <div className="stage-head__status">
            <span className={`status-dot status-dot--${sim.status}`} aria-hidden="true" />
            {STATUS_LABEL[sim.status]}
          </div>
        </div>

        <CollisionCanvas
          snapshot={sim.snapshot}
          scenario={sim.scenario}
          sinceImpact={sim.sinceImpact}
          a={config.a}
          b={config.b}
        />

        <div className="stage-foot stage-foot--collisions">
          <div className="stage__legend">
            {(['A', 'B'] as const).map((id) => {
              const object = id === 'A' ? config.a : config.b;
              const x = id === 'A' ? sim.snapshot.xA : sim.snapshot.xB;
              const v = id === 'A' ? sim.snapshot.velocityA : sim.snapshot.velocityB;
              return (
                <span key={id} className="stage__legend-item">
                  <span className="stage__swatch" style={{ background: object.color }} aria-hidden="true" />
                  Object {id} · x = {formatNumber(x, 2)} m · v = {formatNumber(v, 2)} m/s
                </span>
              );
            })}
          </div>
          <div className="vector-legend" aria-label="Vector and marker colours">
            <span>
              <i style={{ background: VECTOR_COLORS.velocity }} aria-hidden="true" />
              Velocity v
            </span>
            <span>
              <i style={{ background: VECTOR_COLORS.momentum }} aria-hidden="true" />
              Momentum p
            </span>
            <span>
              <i style={{ background: VECTOR_COLORS.impact }} aria-hidden="true" />
              Impact point
            </span>
          </div>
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
            disabled={!canStep}
            ariaLabel="Step forward 0.05 seconds"
            title="Step forward 0.05 s (S)"
            keyshortcuts="S"
          >
            Step +0.05 s
          </Button>
          <Button onClick={sim.reset} title="Reset (R)" keyshortcuts="R">
            Reset
          </Button>
          <Button onClick={sim.replay} title="Replay from the start">
            Replay
          </Button>
        </div>
        <div className="transport__speed">
          <SegmentedControl<SimSpeed>
            label="Playback speed"
            options={SPEED_OPTIONS}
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
          <span>
            <kbd>0.25×</kbd> Slow motion
          </span>
        </div>
        <p className="sr-only" role="status">
          {STATUS_LABEL[sim.status]}. {phaseText}
        </p>
      </div>

      <div className="sim__readouts">
        <CollisionReadouts sim={sim} a={config.a} b={config.b} />
      </div>

      <div className="sim__graphs">
        <CollisionVisuals sim={sim} a={config.a} b={config.b} />
      </div>

      <aside className="sim__panel">
        <CollisionControls config={config} onChange={onChange} onScenario={onScenario} />
      </aside>
    </div>
  );
}
