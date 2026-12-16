import { useEffect, useRef, useState } from 'react';
import type { ObjectShape } from './config';
import { drawScene } from './render';
import type { SimulatedBody } from './useGravitySimulation';

interface SimulationCanvasProps {
  bodies: SimulatedBody[];
  shape: ObjectShape;
}

export function SimulationCanvas({ bodies, shape }: SimulationCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 720, height: 420 });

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
    drawScene(ctx, size.width, size.height, {
      bodies: bodies.map((body) => ({
        id: body.id,
        color: body.color,
        startHeight: body.config.height,
        height: body.sample.height,
        speed: body.sample.speed,
        impactSpeed: body.impactSpeed,
        landed: body.sample.landed,
        fallTime: body.fallTime,
        time: body.sample.time,
        conditions: body.conditions,
      })),
      shape,
    });
  }, [bodies, shape, size]);

  return (
    <div className="stage" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className="stage__canvas"
        role="img"
        aria-label="Free-fall simulation canvas. Objects fall beside a height ruler, and trail dots mark each object's position every 0.2 seconds. The current measurements are listed below the simulation."
      />
    </div>
  );
}
