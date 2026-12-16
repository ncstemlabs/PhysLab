import { useEffect, useRef, useState } from 'react';
import { drawInertiaScene } from './render';
import type { SimulatedCart } from './useInertiaSimulation';

interface InertiaCanvasProps {
  carts: SimulatedCart[];
  comparison: boolean;
}

export function InertiaCanvas({ carts, comparison }: InertiaCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 760, height: 380 });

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
    drawInertiaScene(ctx, size.width, size.height, {
      carts: carts.map((cart) => ({
        id: cart.id,
        color: cart.color,
        mass: cart.mass,
        position: cart.state.position,
        velocity: cart.state.velocity,
        acceleration: cart.forces.acceleration,
        appliedForce: cart.forces.appliedForce,
        frictionForce: cart.forces.frictionForce,
        netForce: cart.forces.netForce,
        motion: cart.motion,
        trail: cart.trail,
      })),
    });
  }, [carts, size]);

  return (
    <div className={`stage stage--inertia${comparison ? ' is-compare' : ''}`} ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className="stage__canvas"
        role="img"
        aria-label="Inertia simulation canvas. Carts move along a horizontal track, and strobe pins mark each cart's position every 0.5 seconds. The current measurements are listed below the simulation."
      />
    </div>
  );
}
