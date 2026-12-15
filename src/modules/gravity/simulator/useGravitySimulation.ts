import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fallTime,
  sampleFall,
  speedAt,
  type FallConditions,
  type FallSample,
} from '../../../physics/gravity';
import {
  activeBodies,
  conditionsFor,
  type BodyConfig,
  type GravitySimConfig,
  type SimSpeed,
} from './config';

export type SimulationStatus = 'ready' | 'running' | 'paused' | 'landed';

export interface SimulatedBody {
  id: 'A' | 'B';
  label: string;
  color: string;
  config: BodyConfig;
  /** The exact conditions used to compute this body's motion. */
  conditions: FallConditions;
  /** Analytic ground time in seconds (Infinity if it can never land). */
  fallTime: number;
  /** Speed at impact, used to scale the velocity vector. */
  impactSpeed: number;
  sample: FallSample;
}

export interface GravitySimulation {
  time: number;
  status: SimulationStatus;
  speed: SimSpeed;
  /** Simulated time at which the last body reaches the ground. */
  endTime: number;
  bodies: SimulatedBody[];
  setSpeed: (speed: SimSpeed) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  restart: () => void;
}

const MAX_FRAME_STEP = 0.05; // seconds of real time, keeps tab switches from jumping

/**
 * Drives the simulation clock. The clock is the single source of truth: all
 * positions and measurements are derived analytically from elapsed time, so
 * the animation can never drift away from the equations.
 */
export function useGravitySimulation(config: GravitySimConfig): GravitySimulation {
  const [time, setTime] = useState(0);
  const [status, setStatus] = useState<SimulationStatus>('ready');
  const [speed, setSpeed] = useState<SimSpeed>(1);
  const timeRef = useRef(0);
  const speedRef = useRef<SimSpeed>(speed);
  speedRef.current = speed;

  const { gravity, initialVelocity, comparison } = config;
  const heightA = config.bodyA.height;
  const heightB = config.bodyB.height;

  // A changed physics input starts a fresh run, so the readings always belong
  // to the visible setup. Mass and shape are left out on purpose: they do not
  // change the trajectory, so the run can continue while they change.
  useEffect(() => {
    timeRef.current = 0;
    setTime(0);
    setStatus('ready');
  }, [gravity, initialVelocity, heightA, heightB, comparison]);

  const bodies = activeBodies(config).map((meta): SimulatedBody => {
    const bodyConfig = meta.id === 'A' ? config.bodyA : config.bodyB;
    const conditions = conditionsFor(config, bodyConfig);
    const duration = fallTime(conditions);
    return {
      id: meta.id,
      label: meta.label,
      color: meta.color,
      config: bodyConfig,
      conditions,
      fallTime: duration,
      impactSpeed: Number.isFinite(duration) ? speedAt(duration, conditions) : 0,
      sample: sampleFall(time, conditions),
    };
  });

  const endTime = bodies.reduce((latest, body) => Math.max(latest, body.fallTime), 0);

  const play = useCallback(() => {
    if (status === 'running') return;
    if (status === 'landed') {
      timeRef.current = 0;
      setTime(0);
    }
    setStatus('running');
  }, [status]);

  const pause = useCallback(() => {
    setStatus((current) => (current === 'running' ? 'paused' : current));
  }, []);

  const reset = useCallback(() => {
    timeRef.current = 0;
    setTime(0);
    setStatus('ready');
  }, []);

  const restart = useCallback(() => {
    timeRef.current = 0;
    setTime(0);
    setStatus('running');
  }, []);

  useEffect(() => {
    if (status !== 'running') return;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(Math.max((now - last) / 1000, 0), MAX_FRAME_STEP);
      last = now;
      const next = timeRef.current + delta * speedRef.current;

      if (next >= endTime) {
        timeRef.current = endTime;
        setTime(endTime);
        setStatus('landed');
        return;
      }

      timeRef.current = next;
      setTime(next);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, endTime]);

  return { time, status, speed, endTime, bodies, setSpeed, play, pause, reset, restart };
}
