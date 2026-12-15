import { useCallback, useEffect, useRef, useState } from 'react';
import {
  advance,
  forcesAt,
  motionState,
  type InertiaForces,
  type InertiaState,
  type MotionState,
} from '../../../physics/inertia';
import {
  activeCarts,
  massFor,
  paramsFor,
  type CartId,
  type InertiaSimConfig,
  type SimSpeed,
} from './config';

export type InertiaStatus = 'ready' | 'running' | 'paused';

export interface InertiaSample {
  /** Simulated time in seconds. */
  t: number;
  /** Position in metres. */
  x: number;
  /** Velocity in m/s. */
  v: number;
  /** Acceleration in m/s². */
  a: number;
}

export interface SimulatedCart {
  id: CartId;
  label: string;
  color: string;
  mass: number;
  state: InertiaState;
  forces: InertiaForces;
  motion: MotionState;
  history: readonly InertiaSample[];
}

export interface InertiaSimulation {
  time: number;
  status: InertiaStatus;
  speed: SimSpeed;
  carts: SimulatedCart[];
  setSpeed: (speed: SimSpeed) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  restart: () => void;
  step: () => void;
}

interface Frame {
  time: number;
  A: InertiaState;
  B: InertiaState;
}

const MAX_FRAME_STEP = 0.05;
const FIXED_STEP = 1 / 240;
const SAMPLE_INTERVAL = 0.05;
const MAX_SAMPLES = 4000;
const STEP_SIZE = 0.1;

function initialFrame(config: InertiaSimConfig): Frame {
  const state: InertiaState = {
    time: 0,
    position: 0,
    velocity: config.initialVelocity,
  };
  return { time: 0, A: { ...state }, B: { ...state } };
}

function sampleOf(state: InertiaState, config: InertiaSimConfig, id: CartId): InertiaSample {
  const forces = forcesAt(state, paramsFor(config, massFor(config, id)));
  return { t: state.time, x: state.position, v: state.velocity, a: forces.acceleration };
}

/**
 * Drives the inertia simulation. The physics state is advanced with a fixed
 * small time step, so the canvas, readouts and graphs all read the same state.
 * Friction, force and direction can change while the run continues; mass,
 * initial velocity and comparison mode start a fresh run.
 */
export function useInertiaSimulation(config: InertiaSimConfig): InertiaSimulation {
  const configRef = useRef(config);
  configRef.current = config;

  const [frame, setFrame] = useState<Frame>(() => initialFrame(config));
  const frameRef = useRef(frame);
  const [status, setStatus] = useState<InertiaStatus>('ready');
  const [speed, setSpeed] = useState<SimSpeed>(1);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const historyRef = useRef<Record<CartId, InertiaSample[]>>({ A: [], B: [] });
  const lastSampleRef = useRef(0);

  const recordSamples = useCallback((next: Frame, cfg: InertiaSimConfig) => {
    if (next.time - lastSampleRef.current < SAMPLE_INTERVAL) return;
    lastSampleRef.current = next.time;
    const ids: CartId[] = cfg.comparison ? ['A', 'B'] : ['A'];
    for (const id of ids) {
      const list = historyRef.current[id];
      list.push(sampleOf(id === 'A' ? next.A : next.B, cfg, id));
      if (list.length > MAX_SAMPLES) list.splice(0, list.length - MAX_SAMPLES);
    }
  }, []);

  const reset = useCallback(() => {
    const cfg = configRef.current;
    const next = initialFrame(cfg);
    frameRef.current = next;
    setFrame(next);
    historyRef.current = {
      A: [sampleOf(next.A, cfg, 'A')],
      B: [sampleOf(next.B, cfg, 'B')],
    };
    lastSampleRef.current = 0;
    setStatus('ready');
  }, []);

  // A changed mass, initial velocity or mode starts a fresh run. Force,
  // friction and direction are allowed to change during a run.
  const resetKey = `${config.massA}|${config.massB}|${config.initialVelocity}|${config.comparison}`;
  useEffect(() => {
    reset();
  }, [resetKey, reset]);

  // Force, friction and direction can change while the run is paused or
  // waiting. Keep the last recorded sample in step with the live values so
  // the acceleration graph never disagrees with the readout.
  const liveKey = `${config.appliedForce}|${config.friction}|${config.direction}`;
  useEffect(() => {
    if (status === 'running') return;
    const cfg = configRef.current;
    const current = frameRef.current;
    const ids: CartId[] = cfg.comparison ? ['A', 'B'] : ['A'];
    for (const id of ids) {
      const list = historyRef.current[id];
      const live = sampleOf(id === 'A' ? current.A : current.B, cfg, id);
      const last = list[list.length - 1];
      if (last && Math.abs(last.t - live.t) < 1e-9) {
        list[list.length - 1] = { ...last, a: live.a };
      } else {
        list.push(live);
        if (list.length > MAX_SAMPLES) list.splice(0, list.length - MAX_SAMPLES);
      }
    }
    setFrame((value) => ({ ...value }));
  }, [liveKey, status]);

  const play = useCallback(() => {
    setStatus((current) => (current === 'running' ? current : 'running'));
  }, []);

  const pause = useCallback(() => {
    setStatus((current) => (current === 'running' ? 'paused' : current));
  }, []);

  const restart = useCallback(() => {
    reset();
    setStatus('running');
  }, [reset]);

  const step = useCallback(() => {
    const cfg = configRef.current;
    const current = frameRef.current;
    const next: Frame = {
      time: current.time + STEP_SIZE,
      A: advance(current.A, paramsFor(cfg, cfg.massA), STEP_SIZE),
      B: advance(current.B, paramsFor(cfg, cfg.massB), STEP_SIZE),
    };
    frameRef.current = next;
    setFrame(next);
    recordSamples(next, cfg);
    setStatus('paused');
  }, [recordSamples]);

  useEffect(() => {
    if (status !== 'running') return;
    let raf = 0;
    let last = performance.now();
    let accumulator = 0;

    const tick = (now: number) => {
      const real = Math.min(Math.max((now - last) / 1000, 0), MAX_FRAME_STEP);
      last = now;
      accumulator += real * speedRef.current;

      let steps = 0;
      while (accumulator >= FIXED_STEP && steps < 80) {
        const cfg = configRef.current;
        const current = frameRef.current;
        frameRef.current = {
          time: current.time + FIXED_STEP,
          A: advance(current.A, paramsFor(cfg, cfg.massA), FIXED_STEP),
          B: advance(current.B, paramsFor(cfg, cfg.massB), FIXED_STEP),
        };
        accumulator -= FIXED_STEP;
        steps += 1;
      }

      if (steps > 0) {
        setFrame(frameRef.current);
        recordSamples(frameRef.current, configRef.current);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, recordSamples]);

  const carts = activeCarts(config).map((meta): SimulatedCart => {
    const state = meta.id === 'A' ? frame.A : frame.B;
    const mass = massFor(config, meta.id);
    const params = paramsFor(config, mass);
    return {
      id: meta.id,
      label: meta.label,
      color: meta.color,
      mass,
      state,
      forces: forcesAt(state, params),
      motion: motionState(state, params),
      history: historyRef.current[meta.id],
    };
  });

  return {
    time: frame.time,
    status,
    speed,
    carts,
    setSpeed,
    play,
    pause,
    reset,
    restart,
    step,
  };
}
