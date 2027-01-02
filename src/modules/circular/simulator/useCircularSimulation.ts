import { useCallback, useEffect, useRef, useState } from 'react';
import {
  circularStateAt,
  type CircularState,
} from '../../../physics/circular';
import {
  FIXED_STEP,
  SAMPLE_INTERVAL,
  STEP_SIZE,
  activeObjectIds,
  effectiveTangentialAcceleration,
  normalizeSimConfig,
  objectConfigFor,
  objectMetaFor,
  type CircularObjectConfig,
  type CircularObjectMeta,
  type CircularSimConfig,
  type ObjectId,
  type SimSpeed,
} from './config';

export type CircularStatus = 'ready' | 'running' | 'paused' | 'ended';

export interface SimulatedCircularObject {
  id: ObjectId;
  meta: CircularObjectMeta;
  params: CircularObjectConfig;
  state: CircularState;
  history: readonly CircularState[];
}

export interface CircularSimulation {
  time: number;
  status: CircularStatus;
  speed: SimSpeed;
  /** Simulation duration for the current setup, in seconds. */
  endTime: number;
  objects: SimulatedCircularObject[];
  setSpeed: (speed: SimSpeed) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  /** Reset to t = 0 and run immediately (used by presets and experiments). */
  restartAndPlay: () => void;
  step: () => void;
}

/** Longest real-time frame the animation loop accepts, in seconds. */
const MAX_FRAME_STEP = 0.05;
/** Safety cap on fixed clock steps processed in one animation frame. */
const MAX_STEPS_PER_FRAME = 100;
/** Safety cap on recorded samples kept per object. */
const MAX_SAMPLES = 3000;

function seedHistory(config: CircularSimConfig): Record<ObjectId, CircularState[]> {
  const aT = effectiveTangentialAcceleration(config);
  return {
    A: [circularStateAt(config.a, aT, 0)],
    B: [circularStateAt(config.b, aT, 0)],
  };
}

/**
 * Setup changes that alter the motion restart the run. Mass and control mode
 * are intentionally excluded: mass changes force and acceleration readouts
 * live without resetting, and switching between v and ω is only a new way to
 * edit the same motion.
 */
function setupKeyOf(config: CircularSimConfig): string {
  const keyOf = (object: CircularObjectConfig) =>
    `${object.radius}|${object.speed}|${object.direction}`;
  return `${config.comparison}|${config.motionMode}|${config.duration}|${effectiveTangentialAcceleration(
    config,
  )}|${keyOf(config.a)}|${keyOf(config.b)}`;
}

/**
 * Drives the circular motion simulator.
 *
 * The clock advances in fixed steps of 1/120 s from an accumulator, so
 * playback speed does not depend on the display frame rate. Every position,
 * angle, velocity and acceleration comes from the closed-form equations in
 * physics/circular.ts, and the graph history stores those same states.
 */
export function useCircularSimulation(rawConfig: CircularSimConfig): CircularSimulation {
  const config = normalizeSimConfig(rawConfig);
  const configRef = useRef(config);
  configRef.current = config;

  const [time, setTime] = useState(0);
  const timeRef = useRef(0);
  const [status, setStatus] = useState<CircularStatus>('ready');
  const statusRef = useRef<CircularStatus>('ready');
  const [speed, setSpeedState] = useState<SimSpeed>(1);
  const speedRef = useRef<SimSpeed>(1);
  const historyRef = useRef<Record<ObjectId, CircularState[]>>(seedHistory(config));
  const lastSampleRef = useRef(0);

  statusRef.current = status;
  speedRef.current = speed;

  const recordSampleAt = useCallback((t: number, cfg: CircularSimConfig) => {
    const ids = activeObjectIds(cfg);
    const aT = effectiveTangentialAcceleration(cfg);
    for (const id of ids) {
      const list = historyRef.current[id];
      list.push(circularStateAt(objectConfigFor(cfg, id), aT, t));
      if (list.length > MAX_SAMPLES) list.splice(0, list.length - MAX_SAMPLES);
    }
  }, []);

  const appendSamplesUntil = useCallback(
    (targetTime: number, cfg: CircularSimConfig) => {
      const end = cfg.duration;
      const target = Math.min(Math.max(targetTime, 0), end);
      let mark = lastSampleRef.current;
      let guard = 0;

      while (mark + SAMPLE_INTERVAL <= target + 1e-9 && guard < 1000) {
        guard += 1;
        const next = Math.min(mark + SAMPLE_INTERVAL, end);
        recordSampleAt(next, cfg);
        mark = next;
        if (next >= target - 1e-9) break;
      }

      // Always finish the curve with a sample at the exact run duration.
      if (target >= end - 1e-9 && end - mark > 1e-9) {
        recordSampleAt(end, cfg);
        mark = end;
      }
      lastSampleRef.current = mark;
    },
    [recordSampleAt],
  );

  const reset = useCallback(() => {
    const cfg = configRef.current;
    historyRef.current = seedHistory(cfg);
    lastSampleRef.current = 0;
    timeRef.current = 0;
    statusRef.current = 'ready';
    setTime(0);
    setStatus('ready');
  }, []);

  const restartAndPlay = useCallback(() => {
    const cfg = configRef.current;
    historyRef.current = seedHistory(cfg);
    lastSampleRef.current = 0;
    timeRef.current = 0;
    statusRef.current = 'running';
    setTime(0);
    setStatus('running');
  }, []);

  const play = useCallback(() => {
    if (statusRef.current === 'running') return;
    if (statusRef.current === 'ended') {
      restartAndPlay();
      return;
    }
    statusRef.current = 'running';
    setStatus('running');
  }, [restartAndPlay]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    statusRef.current = 'paused';
    setStatus('paused');
  }, []);

  const setSpeed = useCallback((next: SimSpeed) => {
    speedRef.current = next;
    setSpeedState(next);
  }, []);

  const step = useCallback(() => {
    const currentStatus = statusRef.current;
    if (currentStatus === 'running' || currentStatus === 'ended') return;
    const cfg = configRef.current;
    const target = Math.min(timeRef.current + STEP_SIZE, cfg.duration);
    appendSamplesUntil(target, cfg);
    timeRef.current = target;
    const nextStatus: CircularStatus = target >= cfg.duration - 1e-9 ? 'ended' : 'paused';
    statusRef.current = nextStatus;
    setTime(target);
    setStatus(nextStatus);
  }, [appendSamplesUntil]);

  // Motion setup changed: start a fresh, valid run. Mass and control mode do
  // not appear in the key, so they never interrupt playback.
  const setupKey = setupKeyOf(config);
  useEffect(() => {
    reset();
  }, [setupKey, reset]);

  // Animation loop: accumulate real time and advance the clock in fixed steps.
  useEffect(() => {
    if (status !== 'running') return;
    let frame = 0;
    let last = performance.now();
    let accumulator = 0;

    const tick = (now: number) => {
      if (statusRef.current !== 'running') return;
      const real = Math.min(Math.max((now - last) / 1000, 0), MAX_FRAME_STEP);
      last = now;
      accumulator += real * speedRef.current;

      const cfg = configRef.current;
      const end = cfg.duration;
      let nextTime = timeRef.current;
      let steps = 0;

      while (accumulator + 1e-12 >= FIXED_STEP && steps < MAX_STEPS_PER_FRAME) {
        accumulator -= FIXED_STEP;
        steps += 1;
        nextTime = Math.min(nextTime + FIXED_STEP, end);
        if (nextTime >= end - 1e-9) {
          nextTime = end;
          break;
        }
      }

      if (steps > 0) {
        appendSamplesUntil(nextTime, cfg);
        timeRef.current = nextTime;
        if (nextTime >= end - 1e-9) {
          timeRef.current = end;
          statusRef.current = 'ended';
          setTime(end);
          setStatus('ended');
          return;
        }
        setTime(nextTime);
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, appendSamplesUntil]);

  const safeTime = Math.min(Math.max(time, 0), config.duration);
  const aT = effectiveTangentialAcceleration(config);
  const objects = activeObjectIds(config).map((id): SimulatedCircularObject => {
    const params = objectConfigFor(config, id);
    return {
      id,
      meta: objectMetaFor(id),
      params,
      state: circularStateAt(params, aT, safeTime),
      history: historyRef.current[id] ?? [],
    };
  });

  return {
    time: safeTime,
    status,
    speed,
    endTime: config.duration,
    objects,
    setSpeed,
    play,
    pause,
    reset,
    restartAndPlay,
    step,
  };
}
