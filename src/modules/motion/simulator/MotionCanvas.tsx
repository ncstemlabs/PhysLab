import { useEffect, useRef, useState } from 'react';
import { formatNumber, signedFixed } from '../../../lib/format';
import { positionRange } from '../../../physics/motion';
import type { MotionSimConfig, MotionViewOptions } from './config';
import { directionInfo } from './labels';
import { drawMotionScene, fitTrackRange, type MotionRenderObject } from './render';
import type { MotionSimulation } from './useMotionSimulation';

interface MotionCanvasProps {
  config: MotionSimConfig;
  sim: MotionSimulation;
  view: MotionViewOptions;
}

function buildLabel(config: MotionSimConfig, sim: MotionSimulation): string {
  const objects = sim.objects.map((object) => {
    const { state } = object;
    const velocity = directionInfo(state.v);
    const acceleration = directionInfo(state.a);
    const velocityText =
      Math.abs(state.v) < 0.005
        ? 'at rest'
        : `${Math.abs(state.v).toFixed(2)} metres per second ${velocity.word}`;
    const accelerationText =
      Math.abs(state.a) < 0.005
        ? 'zero acceleration'
        : `acceleration ${Math.abs(state.a).toFixed(2)} metres per second squared ${acceleration.word}`;
    return `Object ${object.id} at ${signedFixed(state.x, 2)} metres, ${velocityText}, ${accelerationText}, total distance ${formatNumber(state.distance, 2)} metres`;
  });
  const destination = config.comparison
    ? ` Destination marker at ${formatNumber(config.destination, 1)} metres.`
    : '';
  return `One-dimensional motion track at time ${formatNumber(sim.time, 2)} seconds. ${objects.join('. ')}.${destination}`;
}

export function MotionCanvas({ config, sim, view }: MotionCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 760, height: 430 });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      setSize({ width: Math.round(box.width), height: Math.round(box.height) });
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

    const objects: MotionRenderObject[] = sim.objects.map((object) => ({
      id: object.id,
      color: object.meta.color,
      x: object.state.x,
      v: object.state.v,
      a: object.state.a,
      history: object.history,
    }));
    const extents = sim.objects.map((object) => positionRange(object.params, config.duration));
    const extraPoints = config.comparison ? [config.destination] : [];
    const range = fitTrackRange(extents, extraPoints);

    drawMotionScene(ctx, size.width, size.height, {
      objects,
      range,
      time: sim.time,
      duration: config.duration,
      comparison: config.comparison,
      showVelocity: view.velocity,
      showAcceleration: view.acceleration,
      showHistory: view.history,
      destination: config.destination,
    });
  }, [config.a, config.b, config.comparison, config.destination, config.duration, sim, size, view]);

  return (
    <div className="stage stage--motion" ref={wrapRef}>
      <canvas ref={canvasRef} className="stage__canvas" role="img" aria-label={buildLabel(config, sim)} />
    </div>
  );
}
