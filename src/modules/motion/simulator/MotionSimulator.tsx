import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, SegmentedControl } from '../../../components/ui/Controls';
import { useSimulatorKeys } from '../../../lib/useSimulatorKeys';
import {
  DEFAULT_VIEW,
  MOTION_COLORS,
  SIM_SPEEDS,
  STEP_SIZE,
  VIEW_TOGGLES,
  type MotionSimConfig,
  type MotionViewOptions,
  type MotionViewToggle,
  type SimSpeed,
} from './config';
import { MotionCanvas } from './MotionCanvas';
import { MotionControls } from './MotionControls';
import { MotionGraphs } from './MotionGraphs';
import { MotionReadouts } from './MotionReadouts';
import { useMotionSimulation, type MotionStatus } from './useMotionSimulation';

interface MotionSimulatorProps {
  config: MotionSimConfig;
  onChange: (patch: Partial<MotionSimConfig>) => void;
  onScenario: (config: MotionSimConfig) => void;
  /** Increment to reset the run. */
  resetSignal: number;
  /** Increment to reset and immediately start the run. */
  runSignal: number;
}

const STATUS_LABEL: Record<MotionStatus, string> = {
  ready: 'Ready',
  running: 'Running',
  paused: 'Paused',
  ended: 'Run complete',
};

const SPEED_OPTIONS = SIM_SPEEDS.map((value) => ({
  value,
  label: value === 0.25 ? '0.25× slow' : `${value}×`,
  hint:
    value === 0.25
      ? 'Slow motion: watch the position update and the arrows closely'
      : `Run at ${value} times normal speed`,
}));

export function MotionSimulator({
  config,
  onChange,
  onScenario,
  resetSignal,
  runSignal,
}: MotionSimulatorProps) {
  const sim = useMotionSimulation(config);
  const running = sim.status === 'running';
  const ended = sim.status === 'ended';
  const rootRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<MotionViewOptions>(DEFAULT_VIEW);

  const { reset, restartAndPlay, pause, play, step } = sim;

  useEffect(() => {
    if (resetSignal === 0) return;
    reset();
  }, [resetSignal, reset]);

  useEffect(() => {
    if (runSignal === 0) return;
    restartAndPlay();
  }, [runSignal, restartAndPlay]);

  const toggleView = useCallback((key: MotionViewToggle['key']) => {
    setView((current) => ({ ...current, [key]: !current[key] }));
  }, []);

  useSimulatorKeys({
    onToggle: running ? pause : play,
    onReset: reset,
    onStep: running ? undefined : step,
    isActive: () => {
      const rect = rootRef.current?.getBoundingClientRect();
      return rect ? rect.bottom > 0 && rect.top < window.innerHeight : false;
    },
  });

  const primaryLabel = running ? 'Pause' : sim.status === 'paused' ? 'Resume' : ended ? 'Play again' : 'Play';
  const primaryIcon = running ? '❚❚' : ended ? '↺' : '▶';
  const primaryTitle = ended ? 'Play again from t = 0 (Space)' : `${primaryLabel} (Space)`;

  return (
    <div className="sim sim--motion" ref={rootRef}>
      <div className="sim__stage">
        <div className="stage-head">
          <div className="stage-head__title">
            <span className="stage-head__led stage-head__led--motion" aria-hidden="true" />
            {config.comparison ? 'Two objects · one straight track' : 'One object · straight track'}
          </div>
          <div className="stage-head__status">
            <span className={`status-dot status-dot--${sim.status}`} aria-hidden="true" />
            {STATUS_LABEL[sim.status]}
          </div>
        </div>

        <MotionCanvas config={config} sim={sim} view={view} />

        <div className="stage-foot stage-foot--motion">
          <div className="stage__legend">
            {sim.objects.map((object) => (
              <span className="stage__legend-item" key={object.id}>
                <span
                  className="stage__swatch"
                  style={{ background: object.meta.color }}
                  aria-hidden="true"
                />
                {object.meta.label}
              </span>
            ))}
            <span className="stage__legend-item">
              <span className="legend-dash" style={{ background: MOTION_COLORS.velocity }} aria-hidden="true" />
              velocity
            </span>
            <span className="stage__legend-item">
              <span
                className="legend-dash"
                style={{ background: MOTION_COLORS.acceleration }}
                aria-hidden="true"
              />
              acceleration
            </span>
          </div>
          <span className="stage-foot__meta">
            History dots every 0.5 s · arrow length scales with magnitude
          </span>
        </div>
      </div>

      <div className="vector-bar" role="group" aria-label="Overlays shown on the track">
        <span className="vector-bar__label">Overlays</span>
        <div className="vector-bar__chips">
          {VIEW_TOGGLES.map((toggle) => {
            const active = view[toggle.key];
            return (
              <button
                key={toggle.key}
                type="button"
                className={`vector-chip${active ? ' is-on' : ''}`}
                aria-pressed={active}
                title={`Show or hide the ${toggle.name.toLowerCase()}`}
                onClick={() => toggleView(toggle.key)}
              >
                <i style={{ background: toggle.color }} aria-hidden="true" />
                {toggle.label}
              </button>
            );
          })}
        </div>
        <span className="vector-bar__hint">Dots mark equal 0.5 s steps</span>
      </div>

      <div className="transport">
        <div className="transport__buttons">
          <Button
            variant="primary"
            onClick={running ? pause : play}
            ariaLabel={`${primaryLabel} simulation`}
            title={primaryTitle}
            keyshortcuts="Space"
          >
            <span aria-hidden="true">{primaryIcon}</span>
            {primaryLabel}
          </Button>
          <Button
            onClick={step}
            disabled={running || ended}
            ariaLabel={`Step forward ${STEP_SIZE} seconds`}
            title={`Step forward ${STEP_SIZE} s (S)`}
            keyshortcuts="S"
          >
            Step +{STEP_SIZE} s
          </Button>
          <Button onClick={reset} ariaLabel="Reset simulation" title="Reset (R)" keyshortcuts="R">
            Reset
          </Button>
          <Button
            onClick={restartAndPlay}
            ariaLabel="Replay simulation from the start"
            title="Replay from t = 0"
          >
            <span aria-hidden="true">↺</span>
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
            <kbd>S</kbd> Step +0.1 s
          </span>
          <span>
            <kbd>R</kbd> Reset
          </span>
          <span>
            <kbd>0.25×</kbd> Slow motion
          </span>
        </div>

        <p className="sr-only" role="status">
          {STATUS_LABEL[sim.status]}.
          {running ? '' : ' Press Space or Play to start or resume.'}
        </p>
      </div>

      <div className="sim__readouts">
        <MotionReadouts config={config} sim={sim} />
      </div>

      <div className="sim__graphs">
        <MotionGraphs config={config} sim={sim} />
      </div>

      <aside className="sim__panel" aria-label="Motion controls">
        <MotionControls config={config} onChange={onChange} onScenario={onScenario} />
      </aside>
    </div>
  );
}
