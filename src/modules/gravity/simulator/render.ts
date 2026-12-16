import { MONO, hexAlpha, niceStep } from '../../../lib/canvas';
import { heightAt, type FallConditions } from '../../../physics/gravity';
import type { ObjectShape } from './config';

const PALETTE = {
  sky: '#070c13',
  plot: '#0a1119',
  grid: 'rgba(122, 148, 176, 0.14)',
  gridStrong: 'rgba(122, 148, 176, 0.3)',
  ground: '#1b2a3a',
  groundFill: '#0b131c',
  muted: 'rgba(150, 170, 192, 0.75)',
  dim: 'rgba(120, 142, 166, 0.5)',
};

const LABEL_GAP = 13;
const TRAIL_STEP = 0.2;

export interface RenderBody {
  id: 'A' | 'B';
  color: string;
  startHeight: number;
  height: number;
  speed: number;
  impactSpeed: number;
  landed: boolean;
  fallTime: number;
  /** Simulated time used for this frame, in seconds. */
  time: number;
  /** Exact conditions of the fall, used to place the trail dots analytically. */
  conditions: FallConditions;
}

export interface RenderScene {
  bodies: RenderBody[];
  shape: ObjectShape;
}

interface Layout {
  height: number;
  left: number;
  top: number;
  plotWidth: number;
  plotHeight: number;
  groundY: number;
  laneX: number[];
  worldMax: number;
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: RenderScene,
): void {
  const layout = layoutFor(width, height, scene);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, width, height);

  drawPlotBase(ctx, layout);
  drawRuler(ctx, layout);
  // Ground comes before the objects so a landed body stays visible on top of it.
  drawGround(ctx, layout);
  drawReleases(ctx, layout, scene);
  drawBodies(ctx, layout, scene);
}

function layoutFor(width: number, height: number, scene: RenderScene): Layout {
  const left = width < 520 ? 44 : 60;
  const right = width < 520 ? 20 : 30;
  const top = 26;
  const bottom = 56;
  const plotWidth = Math.max(width - left - right, 10);
  const plotHeight = Math.max(height - top - bottom, 10);
  const highest = scene.bodies.reduce((max, body) => Math.max(max, body.startHeight), 1);
  const worldMax = Math.max(highest * 1.06, 1);
  const laneX = scene.bodies.map((_, index) => {
    if (scene.bodies.length === 1) return left + plotWidth * 0.5;
    return left + plotWidth * (index === 0 ? 0.36 : 0.64);
  });

  return {
    height,
    left,
    top,
    plotWidth,
    plotHeight,
    groundY: top + plotHeight,
    laneX,
    worldMax,
  };
}

function heightToY(layout: Layout, height: number): number {
  return layout.groundY - (height / layout.worldMax) * layout.plotHeight;
}

function drawPlotBase(ctx: CanvasRenderingContext2D, layout: Layout): void {
  ctx.fillStyle = PALETTE.plot;
  ctx.fillRect(layout.left, layout.top, layout.plotWidth, layout.plotHeight);

  // Faint vertical guide in each lane.
  ctx.save();
  ctx.strokeStyle = 'rgba(122, 148, 176, 0.08)';
  ctx.lineWidth = 1;
  for (const x of layout.laneX) {
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, layout.top);
    ctx.lineTo(Math.round(x) + 0.5, layout.groundY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRuler(ctx: CanvasRenderingContext2D, layout: Layout): void {
  const step = niceStep(layout.worldMax / 5);
  const digits = step < 1 ? 1 : 0;

  ctx.save();
  ctx.font = `500 11px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 1;

  for (let value = 0; value <= layout.worldMax + 1e-9; value += step) {
    const y = Math.round(heightToY(layout, value)) + 0.5;
    ctx.strokeStyle = value === 0 ? PALETTE.gridStrong : PALETTE.grid;
    ctx.beginPath();
    ctx.moveTo(layout.left, y);
    ctx.lineTo(layout.left + layout.plotWidth, y);
    ctx.stroke();

    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(value.toFixed(digits), layout.left - 10, y);

    ctx.strokeStyle = PALETTE.gridStrong;
    ctx.beginPath();
    ctx.moveTo(layout.left - 5, y);
    ctx.lineTo(layout.left, y);
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `600 10px ${MONO}`;
  ctx.fillText('HEIGHT / m', layout.left, layout.top - 9);
  ctx.restore();
}

function drawReleases(ctx: CanvasRenderingContext2D, layout: Layout, scene: RenderScene): void {
  ctx.save();
  ctx.font = `500 10px ${MONO}`;
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';

  const labelYs: number[] = [];

  scene.bodies.forEach((body, index) => {
    const x = layout.laneX[index];
    const releaseY = heightToY(layout, body.startHeight);
    const y = Math.round(releaseY) + 0.5;

    ctx.strokeStyle = hexAlpha(body.color, 0.34);
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(layout.left + 8, y);
    ctx.lineTo(x - 14, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 14, y);
    ctx.lineTo(layout.left + layout.plotWidth, y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Release marker on the body's own lane.
    ctx.strokeStyle = hexAlpha(body.color, 0.8);
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.lineTo(x + 13, y);
    ctx.stroke();

    // Stack labels when two release heights land on the same line.
    let labelY = releaseY - 5;
    while (labelYs.some((used) => Math.abs(used - labelY) < LABEL_GAP)) {
      labelY -= LABEL_GAP;
    }
    labelYs.push(labelY);

    ctx.fillStyle = hexAlpha(body.color, 0.9);
    ctx.fillText(
      `${body.startHeight.toFixed(1)} m`,
      layout.left + layout.plotWidth - 4,
      labelY,
    );
  });

  ctx.restore();
}

function drawBodies(ctx: CanvasRenderingContext2D, layout: Layout, scene: RenderScene): void {
  scene.bodies.forEach((body, index) => {
    const x = layout.laneX[index];
    const y = heightToY(layout, body.height);
    const radius = Math.max(8, Math.min(13, layout.plotHeight * 0.032));
    const size = radius * 2;

    // Strobe trail: analytic positions every 0.2 s, so the spacing shows acceleration.
    if (body.time > 0) {
      ctx.save();
      const trailX = x - 16;
      const count = Math.floor((body.time + 1e-6) / TRAIL_STEP);
      for (let k = 1; k <= count; k += 1) {
        const t = k * TRAIL_STEP;
        const ty = heightToY(layout, heightAt(t, body.conditions));
        const second = k % 5 === 0;
        ctx.beginPath();
        ctx.arc(trailX, ty, second ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = hexAlpha(body.color, second ? 0.75 : 0.38);
        ctx.fill();
      }
      ctx.restore();
    }

    // Drop path from the current position up to the release height.
    ctx.save();
    ctx.strokeStyle = hexAlpha(body.color, body.landed ? 0.16 : 0.5);
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, heightToY(layout, body.startHeight));
    ctx.stroke();
    ctx.restore();

    // Height guide back to the ruler.
    ctx.save();
    ctx.strokeStyle = hexAlpha(body.color, 0.18);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(layout.left, y);
    ctx.lineTo(x - radius - 4, y);
    ctx.stroke();
    ctx.restore();

    // Velocity vector, scaled against the body's impact speed.
    if (body.speed > 0.05) {
      const arrowX = x + radius + 16;
      const length = 10 + Math.min(body.speed / Math.max(body.impactSpeed, 1), 1) * 34;
      ctx.save();
      ctx.strokeStyle = hexAlpha(body.color, 0.9);
      ctx.fillStyle = hexAlpha(body.color, 0.9);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(arrowX, y - 2);
      ctx.lineTo(arrowX, y + length);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(arrowX - 4, y + length - 5);
      ctx.lineTo(arrowX, y + length);
      ctx.lineTo(arrowX + 4, y + length - 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Object shadow ring, then the shape itself.
    ctx.save();
    ctx.fillStyle = hexAlpha(body.color, 0.12);
    ctx.beginPath();
    ctx.arc(x, y, radius + 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = body.color;
    ctx.strokeStyle = hexAlpha(body.color, 0.95);
    ctx.lineWidth = 1;
    drawShape(ctx, scene.shape, x, y, size);

    ctx.fillStyle = '#05090f';
    ctx.font = `600 10px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(body.id, x, y + 0.5);
    ctx.restore();

    if (body.landed) {
      ctx.save();
      ctx.fillStyle = hexAlpha(body.color, 0.95);
      ctx.font = `500 10px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`t = ${body.fallTime.toFixed(2)} s`, x, layout.groundY + 22);
      ctx.restore();
    }
  });
}

function drawGround(ctx: CanvasRenderingContext2D, layout: Layout): void {
  const y = Math.round(layout.groundY) + 0.5;

  ctx.save();
  ctx.fillStyle = PALETTE.groundFill;
  ctx.fillRect(layout.left, layout.groundY, layout.plotWidth, layout.height - layout.groundY);

  ctx.strokeStyle = PALETTE.ground;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(layout.left, y);
  ctx.lineTo(layout.left + layout.plotWidth, y);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(80, 108, 136, 0.34)';
  for (let x = layout.left + 4; x < layout.left + layout.plotWidth; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, layout.groundY + 9);
    ctx.lineTo(x + 6, layout.groundY + 3);
    ctx.stroke();
  }

  ctx.fillStyle = PALETTE.dim;
  ctx.font = `600 10px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('GROUND  0 m', layout.left + 2, layout.height - 10);
  ctx.restore();
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  shape: ObjectShape,
  x: number,
  y: number,
  size: number,
): void {
  const half = size / 2;
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(x, y, half, 0, Math.PI * 2);
  } else if (shape === 'square') {
    ctx.rect(x - half, y - half, size, size);
  } else {
    ctx.moveTo(x, y - half);
    ctx.lineTo(x + half, y);
    ctx.lineTo(x, y + half);
    ctx.lineTo(x - half, y);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
}
