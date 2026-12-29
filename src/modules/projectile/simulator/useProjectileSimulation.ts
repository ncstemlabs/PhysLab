import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  computeTrajectory,
  type ProjectileConditions,
  type ProjectileState,
  type Trajectory,
  type TrajectorySummary,
} from '../../../physics/projectile';
import {
  activeLaunches,
  conditionsFor,
  type LaunchConfig,
  type LaunchId,
  type ProjectileSimConfig,
  type SimSpeed,
} from './config';

export type ProjectileStatus = 'ready' | 'running' | 'paused' | 'landed';

export interface ProjectileLaunch {
  id: LaunchId;
  label: string;
  color: string;
  config: LaunchConfig;
  conditions: ProjectileConditions;
  trajectory: Trajectory;
  summary: TrajectorySummary;
  /** Same launch without air resistance, drawn as a dashed reference when drag is on. */
  reference: Trajectory | null;
  state: ProjectileState;
}

export interface ProjectileSimulation {
  time: number;
  status: ProjectileStatus;
  speed: SimSpeed;
  /** Latest touchdown time across the active launches, in seconds. */
  endTime: number;
  launches: ProjectileLaunch[];
  setSpeed: (speed: SimSpeed) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  restart: () => void;
  step: () => void;
}

const MAX_FRAME_STEP = 0.05; // seconds of real time, keeps tab switches from jumping
export const STEP_SIZE = 0.1; // simulated seconds advanced by one step

interface BuiltTrajectory {
  conditions: ProjectileConditions;
  trajectory: Trajectory;
  reference: Trajectory | null;
}

function buildTrajectory(launch: LaunchConfig): BuiltTrajectory {
  const conditions = conditionsFor(launch);
  const trajectory = computeTrajectory(conditions);
  const withDrag = conditions.airResistance && conditions.drag > 0;
  const reference = withDrag
    ? computeTrajectory({ ...conditions, airResistance: false, drag: 0 })
    : null;
  return { conditions, trajectory, reference };
}

/**
 * Drives the projectile simulation clock. Trajectories are computed once per
 * setup (analytic for ideal launches, RK4 for drag launches); the clock only
 * picks a state from those trajectories, so the canvas, readouts and graphs
 * always agree with the equations.
 */
export function useProjectileSimulation(config: ProjectileSimConfig): ProjectileSimulation {
  const [time, setTime] = useState(0);
  const [status, setStatus] = useState<ProjectileStatus>('ready');
  const [speed, setSpeed] = useState<SimSpeed>(1);
  const timeRef = useRef(0);
  const statusRef = useRef(status);
  statusRef.current = status;
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const built = useMemo(
    () => ({ A: buildTrajectory(config.a), B: buildTrajectory(config.b) }),
    [config.a, config.b],
  );
  const metas = activeLaunches(config);
  const rawEnd = metas.reduce(
    (latest, meta) => Math.max(latest, built[meta.id].trajectory.summary.flightTime),
    0,
  );
  const endTime = Number.isFinite(rawEnd) ? rawEnd : 0;
  const endTimeRef = useRef(endTime);
  endTimeRef.current = endTime;

  const reset = useCallback(() => {
    statusRef.current = 'ready';
    timeRef.current = 0;
    setTime(0);
    setStatus('ready');
  }, []);

  // Any change to the launch setup starts a fresh run, so the readings always
  // belong to the visible setup. Visual toggles live outside this config.
  const setupKey = JSON.stringify(config);
  useEffect(() => {
    reset();
  }, [setupKey, reset]);

  const play = useCallback(() => {
    if (statusRef.current === 'running') return;
    if (statusRef.current === 'landed') {
      timeRef.current = 0;
      setTime(0);
    }
    statusRef.current = 'running';
    setStatus('running');
  }, []);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    statusRef.current = 'paused';
    setStatus('paused');
  }, []);

  const restart = useCallback(() => {
    statusRef.current = 'running';
    timeRef.current = 0;
    setTime(0);
    setStatus('running');
  }, []);

  const step = useCallback(() => {
    if (statusRef.current === 'running') return;
    const next = Math.min(timeRef.current + STEP_SIZE, endTimeRef.current);
    const nextStatus: ProjectileStatus = next >= endTimeRef.current ? 'landed' : 'paused';
    statusRef.current = nextStatus;
    timeRef.current = next;
    setTime(next);
    setStatus(nextStatus);
  }, []);

  useEffect(() => {
    if (status !== 'running') return;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      // A reset or pause may have happened since this frame was requested;
      // the status ref updates at once, unlike React state.
      if (statusRef.current !== 'running') return;
      const delta = Math.min(Math.max((now - last) / 1000, 0), MAX_FRAME_STEP);
      last = now;
      const next = timeRef.current + delta * speedRef.current;

      if (next >= endTime) {
        statusRef.current = 'landed';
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

  const launches = metas.map((meta): ProjectileLaunch => {
    const entry = built[meta.id];
    const launchConfig = meta.id === 'A' ? config.a : config.b;
    const state = entry.trajectory.at(time);
    return {
      id: meta.id,
      label: meta.label,
      color: meta.color,
      config: launchConfig,
      conditions: entry.conditions,
      trajectory: entry.trajectory,
      summary: entry.trajectory.summary,
      reference: entry.reference,
      state,
    };
  });

  return {
    time,
    status,
    speed,
    endTime,
    launches,
    setSpeed,
    play,
    pause,
    reset,
    restart,
    step,
  };
}
