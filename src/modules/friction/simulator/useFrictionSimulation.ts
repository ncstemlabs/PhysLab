import { useCallback, useEffect, useRef, useState } from 'react';
import {
  advanceHorizontal,
  advanceIncline,
  analyzeHorizontal,
  analyzeIncline,
  type FrictionDynamics,
} from '../../../physics/friction';
import { STEP_SIZE, type FrictionMode, type FrictionSimConfig, type SimSpeed } from './config';

export type FrictionStatus = 'ready' | 'running' | 'paused';

export interface SlipEvent {
  id: number;
  /** Direction of the motion that has just started. */
  direction: -1 | 1;
  mode: FrictionMode;
}

export interface FrictionSimulation {
  position: number;
  velocity: number;
  time: number;
  status: FrictionStatus;
  speed: SimSpeed;
  /** Forces and motion state at the current instant, in SI units. */
  dynamics: FrictionDynamics;
  /** Recent static-to-kinetic transition, cleared after a short time. */
  slipEvent: SlipEvent | null;
  setSpeed: (speed: SimSpeed) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  /** Reset to the start and run immediately (used by presets and experiments). */
  restartAndPlay: () => void;
  step: () => void;
}

interface MotionSnapshot {
  position: number;
  velocity: number;
  time: number;
  status: FrictionStatus;
  speed: SimSpeed;
}

/** Longest real-time frame the animation loop accepts, in seconds. */
const MAX_FRAME_STEP = 0.05;
/** How long the slip notice stays before it clears, in milliseconds. */
const SLIP_NOTICE_MS = 3000;
/** Velocity change below this size is treated as no start for the slip notice. */
const START_EPSILON = 1e-7;

function startedMoving(previousVelocity: number, nextVelocity: number): boolean {
  if (Math.abs(nextVelocity) <= START_EPSILON) return false;
  if (Math.abs(previousVelocity) <= START_EPSILON) return true;
  return Math.sign(previousVelocity) !== Math.sign(nextVelocity);
}

/**
 * Drives the friction simulation. Physics inputs can change while a run is in
 * progress, so dragging the applied force or the slope angle lets the block
 * respond at once. Only a change between horizontal and inclined mode resets
 * the run, because the two modes measure position along different axes.
 */
export function useFrictionSimulation(config: FrictionSimConfig): FrictionSimulation {
  const configRef = useRef(config);
  configRef.current = config;

  const initialRef = useRef<MotionSnapshot>({
    position: 0,
    velocity: 0,
    time: 0,
    status: 'ready',
    speed: 1,
  });
  const snapshotRef = useRef<MotionSnapshot>(initialRef.current);
  const [snapshot, setSnapshot] = useState<MotionSnapshot>(initialRef.current);

  const [slipEvent, setSlipEvent] = useState<SlipEvent | null>(null);
  const slipIdRef = useRef(0);
  const slipTimerRef = useRef<number | null>(null);
  const modeRef = useRef(config.mode);

  const commit = useCallback((next: MotionSnapshot) => {
    snapshotRef.current = next;
    setSnapshot(next);
  }, []);

  const clearSlip = useCallback(() => {
    if (slipTimerRef.current !== null) {
      window.clearTimeout(slipTimerRef.current);
      slipTimerRef.current = null;
    }
    setSlipEvent(null);
  }, []);

  const showSlip = useCallback((direction: -1 | 1, mode: FrictionMode) => {
    slipIdRef.current += 1;
    setSlipEvent({ id: slipIdRef.current, direction, mode });
    if (slipTimerRef.current !== null) window.clearTimeout(slipTimerRef.current);
    slipTimerRef.current = window.setTimeout(() => {
      slipTimerRef.current = null;
      setSlipEvent(null);
    }, SLIP_NOTICE_MS);
  }, []);

  useEffect(
    () => () => {
      if (slipTimerRef.current !== null) window.clearTimeout(slipTimerRef.current);
    },
    [],
  );

  const reset = useCallback(() => {
    clearSlip();
    const current = snapshotRef.current;
    commit({ ...current, position: 0, velocity: 0, time: 0, status: 'ready' });
  }, [clearSlip, commit]);

  const restartAndPlay = useCallback(() => {
    clearSlip();
    const current = snapshotRef.current;
    commit({ ...current, position: 0, velocity: 0, time: 0, status: 'running' });
  }, [clearSlip, commit]);

  // A different mode uses a different axis, so start a fresh run.
  useEffect(() => {
    if (modeRef.current === config.mode) return;
    modeRef.current = config.mode;
    clearSlip();
    const current = snapshotRef.current;
    commit({ ...current, position: 0, velocity: 0, time: 0, status: 'ready' });
  }, [config.mode, clearSlip, commit]);

  const play = useCallback(() => {
    const current = snapshotRef.current;
    if (current.status === 'running') return;
    commit({ ...current, status: 'running' });
  }, [commit]);

  const pause = useCallback(() => {
    const current = snapshotRef.current;
    if (current.status !== 'running') return;
    commit({ ...current, status: 'paused' });
  }, [commit]);

  const setSpeed = useCallback(
    (speed: SimSpeed) => {
      const current = snapshotRef.current;
      commit({ ...current, speed });
    },
    [commit],
  );

  const advance = useCallback(
    (dt: number) => {
      const current = snapshotRef.current;
      if (current.status !== 'running' || !(dt > 0)) return;
      const currentConfig = configRef.current;
      const state = { position: current.position, velocity: current.velocity };
      const motion =
        currentConfig.mode === 'incline'
          ? advanceIncline(
              state,
              {
                mass: currentConfig.mass,
                angleDeg: currentConfig.angleDeg,
                muS: currentConfig.muS,
                muK: currentConfig.muK,
              },
              dt,
            )
          : advanceHorizontal(
              state,
              {
                mass: currentConfig.mass,
                appliedForce: currentConfig.appliedForce,
                muS: currentConfig.muS,
                muK: currentConfig.muK,
              },
              dt,
            );
      const next: MotionSnapshot = {
        ...current,
        position: motion.position,
        velocity: motion.velocity,
        time: current.time + dt,
      };
      commit(next);
      if (startedMoving(current.velocity, next.velocity)) {
        showSlip(next.velocity > 0 ? 1 : -1, currentConfig.mode);
      }
    },
    [commit, showSlip],
  );

  const step = useCallback(() => {
    const current = snapshotRef.current;
    if (current.status === 'running') return;
    const currentConfig = configRef.current;
    const state = { position: current.position, velocity: current.velocity };
    const motion =
      currentConfig.mode === 'incline'
        ? advanceIncline(
            state,
            {
              mass: currentConfig.mass,
              angleDeg: currentConfig.angleDeg,
              muS: currentConfig.muS,
              muK: currentConfig.muK,
            },
            STEP_SIZE,
          )
        : advanceHorizontal(
            state,
            {
              mass: currentConfig.mass,
              appliedForce: currentConfig.appliedForce,
              muS: currentConfig.muS,
              muK: currentConfig.muK,
            },
            STEP_SIZE,
          );
    const next: MotionSnapshot = {
      ...current,
      position: motion.position,
      velocity: motion.velocity,
      time: current.time + STEP_SIZE,
      status: 'paused',
    };
    commit(next);
    if (startedMoving(current.velocity, next.velocity)) {
      showSlip(next.velocity > 0 ? 1 : -1, currentConfig.mode);
    }
  }, [commit, showSlip]);

  useEffect(() => {
    if (snapshot.status !== 'running') return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const realSeconds = Math.min(Math.max((now - last) / 1000, 0), MAX_FRAME_STEP);
      last = now;
      if (snapshotRef.current.status !== 'running') return;
      advance(realSeconds * snapshotRef.current.speed);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [snapshot.status, advance]);

  const dynamics: FrictionDynamics =
    config.mode === 'incline'
      ? analyzeIncline({
          mass: config.mass,
          angleDeg: config.angleDeg,
          muS: config.muS,
          muK: config.muK,
          velocity: snapshot.velocity,
        })
      : analyzeHorizontal({
          mass: config.mass,
          appliedForce: config.appliedForce,
          muS: config.muS,
          muK: config.muK,
          velocity: snapshot.velocity,
        });

  return {
    position: snapshot.position,
    velocity: snapshot.velocity,
    time: snapshot.time,
    status: snapshot.status,
    speed: snapshot.speed,
    dynamics,
    slipEvent,
    setSpeed,
    play,
    pause,
    reset,
    restartAndPlay,
    step,
  };
}
