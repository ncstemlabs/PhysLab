import { useEffect, useRef, useState } from 'react';
import {
  horizontalDirection,
  motionLabel,
  frictionDescription,
  slopeDirection,
} from './labels';
import type { FrictionSimConfig } from './config';
import { surfaceFor } from '../../../physics/friction';
import type { FrictionSimulation, SlipEvent } from './useFrictionSimulation';
import { drawFrictionScene, type FrictionRenderScene } from './render';
import type { ForceVisibility } from './vectors';

interface FrictionCanvasProps {
  config: FrictionSimConfig;
  sim: FrictionSimulation;
  visibility: ForceVisibility;
}

function buildLabel(config: FrictionSimConfig, sim: FrictionSimulation): string {
  const dynamics = sim.dynamics;
  const surface = surfaceFor(config.surface).name.toLowerCase();
  const mass = dynamics.mass.toFixed(1);

  if (dynamics.mode === 'incline') {
    const friction = frictionDescription(dynamics);
    const condition = dynamics.staticConditionHolds
      ? `The angle is below the critical angle of ${dynamics.criticalAngleDeg.toFixed(2)} degrees, so static friction can hold the block.`
      : `The angle is above the critical angle of ${dynamics.criticalAngleDeg.toFixed(2)} degrees, so the block slides down.`;
    const netText =
      Math.abs(dynamics.net) < 0.005
        ? 'Net force is zero.'
        : `Net force is ${Math.abs(dynamics.net).toFixed(2)} newtons ${slopeDirection(dynamics.net).word}.`;
    const velocityText =
      Math.abs(dynamics.velocity) < 0.005
        ? 'Velocity is zero.'
        : `Velocity is ${Math.abs(dynamics.velocity).toFixed(2)} metres per second ${slopeDirection(dynamics.velocity).word}.`;
    const accelerationText =
      Math.abs(dynamics.acceleration) < 0.005
        ? 'Acceleration is zero.'
        : `Acceleration is ${Math.abs(dynamics.acceleration).toFixed(2)} metres per second squared ${slopeDirection(dynamics.acceleration).word}.`;

    return (
      `Inclined plane at ${dynamics.angleDeg.toFixed(1)} degrees with a ${surface} surface and a ${mass} kilogram block. ` +
      `${motionLabel(dynamics)}. ` +
      `Gravity is ${dynamics.weight.toFixed(2)} newtons down. ` +
      `The parallel component is ${dynamics.parallel.toFixed(2)} newtons down the slope. ` +
      `The perpendicular component is ${dynamics.perpendicular.toFixed(2)} newtons into the slope. ` +
      `Normal force is ${dynamics.normal.toFixed(2)} newtons out of the slope. ` +
      `${friction} ${condition} ${netText} ${velocityText} ${accelerationText} ` +
      'Force arrows share one scale.'
    );
  }

  const friction = frictionDescription(dynamics);
  const applied = horizontalDirection(dynamics.appliedForce);
  const appliedText =
    Math.abs(dynamics.appliedForce) < 0.005
      ? 'Applied force is zero.'
      : `Applied force is ${Math.abs(dynamics.appliedForce).toFixed(2)} newtons ${applied.word}.`;
  const netText =
    Math.abs(dynamics.net) < 0.005
      ? 'Net force is zero.'
      : `Net force is ${Math.abs(dynamics.net).toFixed(2)} newtons ${horizontalDirection(dynamics.net).word}.`;
  const velocityText =
    Math.abs(dynamics.velocity) < 0.005
      ? 'Velocity is zero.'
      : `Velocity is ${Math.abs(dynamics.velocity).toFixed(2)} metres per second ${horizontalDirection(dynamics.velocity).word}.`;
  const accelerationText =
    Math.abs(dynamics.acceleration) < 0.005
      ? 'Acceleration is zero.'
      : `Acceleration is ${Math.abs(dynamics.acceleration).toFixed(2)} metres per second squared ${horizontalDirection(dynamics.acceleration).word}.`;

  return (
    `Horizontal ${surface} surface with a ${mass} kilogram block. ${motionLabel(dynamics)}. ${appliedText} ` +
    `${friction} Normal force is ${dynamics.normal.toFixed(2)} newtons up. Gravity is ${dynamics.weight.toFixed(2)} newtons down. ` +
    `Static friction limit is ${dynamics.maxStatic.toFixed(2)} newtons. ` +
    `${netText} ${velocityText} ${accelerationText} Force arrows share one scale.`
  );
}

function slipMessage(event: SlipEvent): string {
  if (event.mode === 'incline') {
    return 'Static friction is broken — the block starts sliding down the slope.';
  }
  return event.direction > 0
    ? 'Static friction is broken — the block starts sliding right.'
    : 'Static friction is broken — the block starts sliding left.';
}

export function FrictionCanvas({ config, sim, visibility }: FrictionCanvasProps) {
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

    const base = {
      mass: config.mass,
      surface: config.surface,
      angleDeg: config.angleDeg,
      muS: config.muS,
      muK: config.muK,
      time: sim.time,
      position: sim.position,
      velocity: sim.velocity,
      visibility,
    };
    const scene: FrictionRenderScene =
      sim.dynamics.mode === 'incline'
        ? { ...base, mode: 'incline', dynamics: sim.dynamics }
        : { ...base, mode: 'horizontal', dynamics: sim.dynamics };
    drawFrictionScene(ctx, size.width, size.height, scene);
  }, [
    config.mass,
    config.surface,
    config.angleDeg,
    config.muS,
    config.muK,
    sim.time,
    sim.position,
    sim.velocity,
    sim.dynamics,
    visibility,
    size,
  ]);

  const label = buildLabel(config, sim);
  const slip = sim.slipEvent;

  return (
    <div className="stage stage--friction" ref={wrapRef}>
      <canvas ref={canvasRef} className="stage__canvas" role="img" aria-label={label} />
      {slip ? (
        <div className="slip-toast" role="status" key={slip.id}>
          <span className="slip-toast__tag" aria-hidden="true">
            Slip
          </span>
          <span>{slipMessage(slip)}</span>
        </div>
      ) : null}
    </div>
  );
}
