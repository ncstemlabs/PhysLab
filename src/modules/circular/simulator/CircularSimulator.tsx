import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, SegmentedControl } from '../../../components/ui/Controls';
import { useSimulatorKeys } from '../../../lib/useSimulatorKeys';
import {
  DEFAULT_VIEW,
  SIM_SPEEDS,
  STEP_SIZE,
  VIEW_TOGGLES,
  type CircularSimConfig,
  type CircularViewOptions,
  type CircularViewToggle,
  type SimSpeed,
} from './config';
import { CircularCanvas } from './CircularCanvas';
import { CircularControls } from './CircularControls';
import { CircularGraphs } from './CircularGraphs';
import { CircularReadouts } from './CircularReadouts';
import { VECTOR_REFERENCE } from './scales';
import { useCircularSimulation, type CircularStatus } from './useCircularSimulation';

interface CircularSimulatorProps {
  config: CircularSimConfig;
  onChange: (patch: Partial<CircularSimConfig>) => void;
  onScenario: (config: CircularSimConfig) => void;
  /** Increment to reset the run. */
  resetSignal: number;
  /** Increment to reset and immediately start the run. */
  runSignal: number;
}

const STATUS_LABEL: Record<CircularStatus, string> = {
  ready: 'Ready',
  running: 'Running',
  paused: 'Paused',
  ended: 'Run complete',
};

const SCALE_KEY = `longest arrow = v ${VECTOR_REFERENCE.velocity} m/s · a ${VECTOR_REFERENCE.acceleration} m/s² · F ${VECTOR_REFERENCE.force} N`;

const SPEED_OPTIONS = SIM_SPEEDS.map((value) => ({
  value,
  label: value === 0.25 ? '0.25× slow' : `${value}×`,
  hint:
    value === 0.25
      ? 'Slow motion: watch the velocity and acceleration arrows closely'
      : `Run at ${value} times normal speed`,
}));

export function CircularSimulator({
  config,
  onChange,
  onScenario,
  resetSignal,
  runSignal,
}: CircularSimulatorProps) {
  const sim = useCircularSimulation(config);
  const running = sim.status === 'running';
  const ended = sim.status === 'ended';
  const nonUniform = config.motionMode === 'nonUniform';
  const rootRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<CircularViewOptions>(DEFAULT_VIEW);

  const { reset, restartAndPlay, pause, play, step } = sim;

  useEffect(() => {
    if (resetSignal === 0) return;
    reset();
  }, [resetSignal, reset]);

  useEffect(() => {
    if (runSignal === 0) return;
    restartAndPlay();
  }, [runSignal, restartAndPlay]);

  const toggleView = useCallback((key: CircularViewToggle['key']) => {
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

  const toggles = VIEW_TOGGLES.filter((toggle) => !toggle.onlyNonUniform || nonUniform);

  return (
    <div className="sim sim--circular" ref={rootRef}>
      <div className="sim__stage">
        <div className="stage-head">
          <div className="stage-head__title">
            <span className="stage-head__led stage-head__led--circular" aria-hidden="true" />
            {config.comparison
              ? 'Two objects · two circular paths'
              : nonUniform
                ? 'One object · non-uniform circular motion'
                : 'One object · uniform circular motion'}
          </div>
          <div className="stage-head__status">
            <span className={`status-dot status-dot--${sim.status}`} aria-hidden="true" />
            {STATUS_LABEL[sim.status]}
          </div>
        </div>

        <CircularCanvas config={config} sim={sim} view={view} />

        <div className="stage-foot stage-foot--circular">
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
            {toggles.map((toggle) => (
              <span className="stage__legend-item" key={toggle.key}>
                <span
                  className={toggle.key === 'trail' ? 'legend-dash legend-dash--ghost' : 'legend-dash'}
                  style={{ background: toggle.color }}
                  aria-hidden="true"
                />
                {toggle.key === 'trail' ? 'ghost trail' : toggle.label.toLowerCase()}
              </span>
            ))}
          </div>
          <span className="stage-foot__meta">
            {config.comparison
              ? `Shared linear radius scale · ${SCALE_KEY}`
              : `Circle size ∝ ∛r · ${SCALE_KEY}`}
          </span>
        </div>
      </div>

      <div className="vector-bar" role="group" aria-label="Vectors shown on the circular path">
        <span className="vector-bar__label">Vectors</span>
        <div className="vector-bar__chips">
          {toggles.map((toggle) => {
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
        <span className="vector-bar__hint">
          {config.comparison
            ? 'A and B use the same arrow scales'
            : 'Length ∝ magnitude (capped at longest arrow)'}
        </span>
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
        <CircularReadouts config={config} sim={sim} />
      </div>

      <div className="sim__graphs">
        <CircularGraphs config={config} sim={sim} />
      </div>

      <aside className="sim__panel" aria-label="Circular motion controls">
        <CircularControls config={config} onChange={onChange} onScenario={onScenario} />
      </aside>
    </div>
  );
}
