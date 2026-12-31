import { useEffect, useRef, useState } from 'react';
import { formatNumber } from '../../../lib/format';
import type { CollisionScenario, CollisionSnapshot } from '../../../physics/collisions';
import type { CollisionObjectConfig } from './config';
import { drawCollisionScene, type CollisionScene } from './render';

interface CollisionCanvasProps {
  snapshot: CollisionSnapshot;
  scenario: CollisionScenario;
  sinceImpact: number | null;
  a: CollisionObjectConfig;
  b: CollisionObjectConfig;
}

export function CollisionCanvas({
  snapshot,
  scenario,
  sinceImpact,
  a,
  b,
}: CollisionCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 760, height: 410 });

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

    const scene: CollisionScene = {
      willCollide: scenario.willCollide,
      restitution: scenario.restitution,
      impact:
        scenario.willCollide && scenario.impactTime !== null
          ? { x: scenario.impactX, time: scenario.impactTime, since: sinceImpact }
          : null,
      objects: [
        {
          id: 'A',
          color: a.color,
          shape: a.shape,
          mass: a.mass,
          radius: scenario.radiusA,
          position: snapshot.xA,
          velocity: snapshot.velocityA,
          momentum: snapshot.momentumA,
        },
        {
          id: 'B',
          color: b.color,
          shape: b.shape,
          mass: b.mass,
          radius: scenario.radiusB,
          position: snapshot.xB,
          velocity: snapshot.velocityB,
          momentum: snapshot.momentumB,
        },
      ],
    };
    drawCollisionScene(ctx, size.width, size.height, scene);
  }, [snapshot, scenario, sinceImpact, a, b, size]);

  const phase = snapshot.collided
    ? 'The objects have collided.'
    : scenario.willCollide
      ? 'The objects are approaching each other.'
      : 'The objects never meet.';
  const label =
    `Collision track. Object A, ${formatNumber(a.mass, 1)} kilograms, is at ${formatNumber(snapshot.xA, 2)} metres moving at ${formatNumber(snapshot.velocityA, 2)} metres per second. ` +
    `Object B, ${formatNumber(b.mass, 1)} kilograms, is at ${formatNumber(snapshot.xB, 2)} metres moving at ${formatNumber(snapshot.velocityB, 2)} metres per second. ` +
    `${phase} ` +
    (scenario.willCollide && scenario.impactTime !== null
      ? `Contact is predicted at ${formatNumber(scenario.impactX, 2)} metres. `
      : '') +
    'Velocity arrows are white and momentum arrows are amber. Live readings are listed below the track.';

  return (
    <div className="stage stage--collisions" ref={wrapRef}>
      <canvas ref={canvasRef} className="stage__canvas" role="img" aria-label={label} />
    </div>
  );
}
