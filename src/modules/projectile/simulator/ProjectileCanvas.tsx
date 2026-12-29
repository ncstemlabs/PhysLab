import { useEffect, useRef, useState } from 'react';
import type { ViewOptions } from './config';
import { drawProjectileScene } from './render';
import type { ProjectileLaunch } from './useProjectileSimulation';

interface ProjectileCanvasProps {
  launches: ProjectileLaunch[];
  time: number;
  view: ViewOptions;
  comparison: boolean;
}

export function ProjectileCanvas({ launches, time, view, comparison }: ProjectileCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 800, height: 430 });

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
    drawProjectileScene(ctx, size.width, size.height, {
      launches: launches.map((launch) => ({
        id: launch.id,
        color: launch.color,
        config: launch.config,
        trajectory: launch.trajectory,
        summary: launch.summary,
        state: launch.state,
        reference: launch.reference,
      })),
      time,
      comparison,
      view,
    });
  }, [launches, time, view, comparison, size]);

  return (
    <div className={`stage stage--projectile${comparison ? ' is-compare' : ''}`} ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className="stage__canvas"
        role="img"
        aria-label={`Projectile motion canvas. ${
          comparison ? 'Two launches are drawn' : 'The projectile is drawn'
        } above a labelled ground grid, with the path, highest point and landing position marked. Current measurements are listed below the simulation.`}
      />
    </div>
  );
}
