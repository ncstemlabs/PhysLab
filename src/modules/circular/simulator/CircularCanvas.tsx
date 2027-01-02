import { useEffect, useRef, useState } from 'react';
import { formatNumber, signedFixed } from '../../../lib/format';
import type { CircularSimConfig, CircularViewOptions } from './config';
import { drawCircularScene, type CircularRenderObject } from './render';
import type { CircularSimulation } from './useCircularSimulation';

interface CircularCanvasProps {
  config: CircularSimConfig;
  sim: CircularSimulation;
  view: CircularViewOptions;
}

function buildLabel(config: CircularSimConfig, sim: CircularSimulation): string {
  const objects = sim.objects.map((object) => {
    const { state, meta } = object;
    const direction = state.direction === 'cw' ? 'clockwise' : 'counterclockwise';
    const period =
      state.period === null ? 'at rest' : `period ${formatNumber(state.period, 2)} seconds`;
    return `${meta.label} at radius ${formatNumber(state.radius, 2)} metres, moving ${direction} at ${formatNumber(
      state.speed,
      2,
    )} metres per second, angle ${signedFixed(state.angularDisplacement, 2)} radians, centripetal acceleration ${formatNumber(
      state.centripetalAcceleration,
      2,
    )} metres per second squared, centripetal force ${formatNumber(
      state.centripetalForce,
      2,
    )} newtons, ${period}`;
  });
  return `Top view of circular motion at time ${formatNumber(sim.time, 2)} seconds. ${objects.join('. ')}.${
    config.comparison
      ? ' Both circles share one linear radius scale.'
      : ' The drawn circle uses a compressed cube-root radius scale so every radius stays visible.'
  }`;
}

/**
 * Canvas wrapper for the circular motion simulator. The scene is redrawn
 * from the simulation state and the physics helpers, never from its own
 * copy of the motion.
 */
export function CircularCanvas({ config, sim, view }: CircularCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 760, height: 480 });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      setSize({ width: Math.max(Math.round(box.width), 80), height: Math.max(Math.round(box.height), 80) });
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const objects: CircularRenderObject[] = sim.objects.map((object) => ({
      id: object.id,
      label: object.meta.label,
      short: object.meta.short,
      color: object.meta.color,
      params: object.params,
      state: object.state,
      history: object.history,
    }));

    drawCircularScene(ctx, size.width, size.height, {
      objects,
      time: sim.time,
      duration: config.duration,
      comparison: config.comparison,
      nonUniform: config.motionMode === 'nonUniform',
      view,
    });
  }, [config.comparison, config.duration, config.motionMode, sim, size, view]);

  return (
    <div className={`stage stage--circular${config.comparison ? ' is-compare' : ''}`} ref={wrapRef}>
      <canvas ref={canvasRef} className="stage__canvas" role="img" aria-label={buildLabel(config, sim)} />
    </div>
  );
}
