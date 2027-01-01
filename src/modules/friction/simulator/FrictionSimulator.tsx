import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, SegmentedControl } from '../../../components/ui/Controls';
import { formatNumber, signedFixed } from '../../../lib/format';
import { useSimulatorKeys } from '../../../lib/useSimulatorKeys';
import { APPLIED_FORCE_MAX, surfaceFor } from '../../../physics/friction';
import {
  FORCE_RAMP_OVERSHOOT,
  FORCE_RAMP_RATE,
  SIM_SPEEDS,
  SURFACE_LOOK,
  forceRampTarget,
  type FrictionSimConfig,
  type SimSpeed,
} from './config';
import { FrictionCanvas } from './FrictionCanvas';
import { FrictionControls } from './FrictionControls';
import { FrictionReadouts } from './FrictionReadouts';
import { FrictionVisuals } from './FrictionVisuals';
import { VectorToggleBar } from './VectorToggleBar';
import {
  DEFAULT_FORCE_VISIBILITY,
  type ForceLayer,
  type ForceVisibility,
} from './vectors';
import {
  useFrictionSimulation,
  type FrictionStatus,
} from './useFrictionSimulation';

interface FrictionSimulatorProps {
  config: FrictionSimConfig;
  onChange: (patch: Partial<FrictionSimConfig>) => void;
  onScenario: (config: FrictionSimConfig) => void;
  /** Increment to reset the run. */
  resetSignal: number;
  /** Increment to reset and immediately start the run. */
  runSignal: number;
}

const STATUS_LABEL: Record<FrictionStatus, string> = {
  ready: 'Ready',
  running: 'Running',
  paused: 'Paused',
};

const SPEED_OPTIONS = SIM_SPEEDS.map((value) => ({
  value,
  label: value === 0.25 ? '0.25× slow' : `${value}×`,
  hint:
    value === 0.25
      ? 'Slow motion: watch the forces change near the static limit'
      : `Run at ${value} times normal speed`,
}));

export function FrictionSimulator({
  config,
  onChange,
  onScenario,
  resetSignal,
  runSignal,
}: FrictionSimulatorProps) {
  const sim = useFrictionSimulation(config);
  const running = sim.status === 'running';
  const rootRef = useRef<HTMLDivElement>(null);

  const [visibility, setVisibility] = useState<ForceVisibility>(DEFAULT_FORCE_VISIBILITY);
  const [ramping, setRamping] = useState(false);

  const configRef = useRef(config);
  configRef.current = config;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const rampRafRef = useRef<number | null>(null);

  const stopRamp = useCallback(() => {
    if (rampRafRef.current !== null) {
      cancelAnimationFrame(rampRafRef.current);
      rampRafRef.current = null;
    }
    setRamping(false);
  }, []);

  useEffect(
    () => () => {
      if (rampRafRef.current !== null) cancelAnimationFrame(rampRafRef.current);
    },
    [],
  );

  const reset = sim.reset;
  const restartAndPlay = sim.restartAndPlay;
  const pause = sim.pause;
  const play = sim.play;
  const step = sim.step;

  useEffect(() => {
    if (resetSignal === 0) return;
    stopRamp();
    reset();
  }, [resetSignal, reset, stopRamp]);

  useEffect(() => {
    if (runSignal === 0) return;
    stopRamp();
    restartAndPlay();
  }, [runSignal, restartAndPlay, stopRamp]);

  useEffect(() => {
    if (config.mode !== 'horizontal') stopRamp();
  }, [config.mode, stopRamp]);

  const toggleLayer = useCallback((layer: ForceLayer) => {
    setVisibility((current) => ({ ...current, [layer]: !current[layer] }));
  }, []);

  const handlePause = useCallback(() => {
    stopRamp();
    pause();
  }, [pause, stopRamp]);

  const handleReset = useCallback(() => {
    stopRamp();
    reset();
  }, [reset, stopRamp]);

  const handleStep = useCallback(() => {
    stopRamp();
    step();
  }, [step, stopRamp]);

  const startRamp = useCallback(() => {
    if (configRef.current.mode !== 'horizontal') return;
    stopRamp();
    restartAndPlay();
    onChangeRef.current({ appliedForce: 0 });
    let force = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const current = configRef.current;
      if (current.mode !== 'horizontal') {
        rampRafRef.current = null;
        setRamping(false);
        return;
      }
      const target = forceRampTarget(current.mass, current.muS);
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      force = Math.min(target, force + FORCE_RAMP_RATE * dt);
      onChangeRef.current({ appliedForce: Math.round(force * 10) / 10 });
      if (force < target - 1e-6) {
        rampRafRef.current = requestAnimationFrame(tick);
      } else {
        rampRafRef.current = null;
        setRamping(false);
      }
    };

    setRamping(true);
    rampRafRef.current = requestAnimationFrame(tick);
  }, [restartAndPlay, stopRamp]);

  const toggleRamp = useCallback(() => {
    if (ramping) stopRamp();
    else startRamp();
  }, [ramping, startRamp, stopRamp]);

  useSimulatorKeys({
    onToggle: running ? handlePause : play,
    onReset: handleReset,
    onStep: running ? undefined : handleStep,
    isActive: () => {
      const rect = rootRef.current?.getBoundingClientRect();
      return rect ? rect.bottom > 0 && rect.top < window.innerHeight : false;
    },
  });

  const primaryLabel = running ? 'Pause' : sim.status === 'paused' ? 'Resume' : 'Play';
  const surface = surfaceFor(config.surface);
  const look = SURFACE_LOOK[config.surface];
  const { dynamics } = sim;

  const rampReachedMax =
    dynamics.mode === 'horizontal' &&
    dynamics.regime === 'static' &&
    config.appliedForce >= APPLIED_FORCE_MAX - 0.05;

  let rampText: string;
  if (ramping) {
    rampText = `Raising the applied force from 0 N. Now ${formatNumber(config.appliedForce, 1)} N. Watch the static limit and the friction type.`;
  } else if (rampReachedMax && dynamics.mode === 'horizontal') {
    rampText = `The ramp reached +${APPLIED_FORCE_MAX} N. The static limit is ${formatNumber(
      dynamics.maxStatic,
      2,
    )} N, so the block still holds.`;
  } else {
    rampText = `Resets the run, starts at 0 N and raises the push by ${FORCE_RAMP_RATE} N/s past the static limit. It stops ${FORCE_RAMP_OVERSHOOT} N after the block starts to slide, or at +${APPLIED_FORCE_MAX} N.`;
  }

  return (
    <div className="sim sim--friction" ref={rootRef}>
      <div className="sim__stage">
        <div className="stage-head">
          <div className="stage-head__title">
            <span className="stage-head__led" aria-hidden="true" />
            {config.mode === 'incline' ? 'Inclined plane' : 'Horizontal surface'}
          </div>
          <div className="stage-head__status">
            <span className={`status-dot status-dot--${sim.status}`} aria-hidden="true" />
            {STATUS_LABEL[sim.status]}
          </div>
        </div>

        <FrictionCanvas config={config} sim={sim} visibility={visibility} />

        <div className="stage-foot stage-foot--friction">
          <div className="stage__legend">
            <span className="stage__legend-item">
              <span
                className="stage__swatch"
                style={{
                  background: `linear-gradient(135deg, ${look.highlight}, ${look.color} 45%, ${look.base})`,
                }}
                aria-hidden="true"
              />
              {surface.name} · μs {config.muS.toFixed(2)} · μk {config.muK.toFixed(2)}
            </span>
            <span className="stage__legend-item">
              {config.mode === 'incline' && dynamics.mode === 'incline'
                ? `θ = ${dynamics.angleDeg.toFixed(1)}°`
                : `${signedFixed(dynamics.appliedForce, 1)} N applied`}
              {' · '}x = {signedFixed(sim.position, 2)} m · v = {signedFixed(sim.velocity, 2)} m/s
            </span>
          </div>
          <span className="stage-foot__meta">
            {dynamics.regime === 'static' ? 'Static friction' : 'Kinetic friction'} · arrows share
            one scale
          </span>
        </div>
      </div>

      <VectorToggleBar mode={config.mode} visibility={visibility} onToggle={toggleLayer} />

      <div className="transport">
        <div className="transport__buttons">
          <Button
            variant="primary"
            onClick={running ? handlePause : play}
            ariaLabel={`${primaryLabel} simulation`}
            title={`${primaryLabel} (Space)`}
            keyshortcuts="Space"
          >
            <span aria-hidden="true">{running ? '❚❚' : '▶'}</span>
            {primaryLabel}
          </Button>
          <Button
            onClick={handleStep}
            disabled={running}
            ariaLabel="Step forward 0.05 seconds"
            title="Step forward 0.05 s (S)"
            keyshortcuts="S"
          >
            Step +0.05 s
          </Button>
          <Button onClick={handleReset} title="Reset (R)" keyshortcuts="R">
            Reset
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

        {config.mode === 'horizontal' ? (
          <div className="ramp-control">
            <div className="ramp-control__copy">
              <span className="ramp-control__label">Static → kinetic ramp</span>
              <span className="ramp-control__text">{rampText}</span>
            </div>
            <Button
              variant={ramping ? 'primary' : 'secondary'}
              onClick={toggleRamp}
              ariaLabel={ramping ? 'Stop the force ramp' : 'Run the force ramp'}
              title={ramping ? 'Stop raising the force' : 'Raise the applied force slowly from 0 N'}
            >
              {ramping ? 'Stop ramp' : 'Run force ramp'}
            </Button>
          </div>
        ) : null}

        <p className="sr-only" role="status">
          {STATUS_LABEL[sim.status]}.
          {running ? '' : ' Press Space or Play to start or resume.'}
        </p>
      </div>

      <div className="sim__readouts">
        <FrictionReadouts config={config} sim={sim} />
      </div>

      <div className="sim__graphs">
        <FrictionVisuals config={config} sim={sim} />
      </div>

      <aside className="sim__panel">
        <FrictionControls config={config} onChange={onChange} onScenario={onScenario} />
      </aside>
    </div>
  );
}
