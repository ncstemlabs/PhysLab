import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildCollisionScenario,
  type CollisionScenario,
  type CollisionSnapshot,
} from '../../../physics/collisions';
import {
  STEP_SIZE,
  effectiveRestitution,
  paramsFor,
  type CollisionSimConfig,
  type SimSpeed,
} from './config';

export type CollisionStatus = 'ready' | 'running' | 'paused' | 'complete';

export interface CollisionSimulation {
  /** Elapsed simulated time, in seconds. */
  time: number;
  status: CollisionStatus;
  speed: SimSpeed;
  /** Closed-form solution for the current inputs. */
  scenario: CollisionScenario;
  /** Exact live state at the current time. */
  snapshot: CollisionSnapshot;
  /** Simulated seconds since the impact, or null before the impact. */
  sinceImpact: number | null;
  setSpeed: (speed: SimSpeed) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  replay: () => void;
  step: () => void;
}

/** Longest real-time frame the animation loop will accept, in seconds. */
const MAX_FRAME_STEP = 0.05;

/**
 * Drives the collision simulation. All quantities come from the analytic
 * scenario, and the animation only advances a clock, so the canvas, readouts,
 * bars and graphs always show the same state. Any change to the physics inputs
 * starts a fresh run at t = 0; shape and colour changes keep the current time.
 */
export function useCollisionSimulation(config: CollisionSimConfig): CollisionSimulation {
  const configRef = useRef(config);
  configRef.current = config;

  const restitution = effectiveRestitution(config);
  const scenario = useMemo(
    () => buildCollisionScenario(paramsFor(configRef.current)),
    // Only physics inputs change the solution. Shape and colour are visual.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      config.a.mass,
      config.a.velocity,
      config.a.position,
      config.b.mass,
      config.b.velocity,
      config.b.position,
      config.kind,
      restitution,
    ],
  );

  const scenarioRef = useRef(scenario);
  scenarioRef.current = scenario;

  const [time, setTime] = useState(0);
  const timeRef = useRef(0);
  const [status, setStatus] = useState<CollisionStatus>('ready');
  const [speed, setSpeed] = useState<SimSpeed>(1);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const reset = useCallback(() => {
    timeRef.current = 0;
    setTime(0);
    setStatus('ready');
  }, []);

  // A new physics solution means a new run.
  useEffect(() => {
    reset();
  }, [scenario, reset]);

  const play = useCallback(() => {
    if (status === 'complete') {
      timeRef.current = 0;
      setTime(0);
    }
    setStatus('running');
  }, [status]);

  const pause = useCallback(() => {
    setStatus((current) => (current === 'running' ? 'paused' : current));
  }, []);

  const replay = useCallback(() => {
    timeRef.current = 0;
    setTime(0);
    setStatus('running');
  }, []);

  const step = useCallback(() => {
    const end = scenarioRef.current.endTime;
    const next = Math.min(timeRef.current + STEP_SIZE, end);
    timeRef.current = next;
    setTime(next);
    setStatus(next >= end ? 'complete' : 'paused');
  }, []);

  useEffect(() => {
    if (status !== 'running') return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const real = Math.min(Math.max((now - last) / 1000, 0), MAX_FRAME_STEP);
      last = now;
      const end = scenarioRef.current.endTime;
      const next = Math.min(timeRef.current + real * speedRef.current, end);
      timeRef.current = next;
      setTime(next);
      if (next >= end) {
        setStatus('complete');
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status]);

  const snapshot = scenario.stateAt(time);
  const sinceImpact =
    snapshot.collided && scenario.impactTime !== null ? Math.max(time - scenario.impactTime, 0) : null;

  return {
    time,
    status,
    speed,
    scenario,
    snapshot,
    sinceImpact,
    setSpeed,
    play,
    pause,
    reset,
    replay,
    step,
  };
}
