import { MONO, hexAlpha, niceStep, roundedRect } from '../../../lib/canvas';
import type {
  HorizontalDynamics,
  InclineDynamics,
  SurfaceId,
} from '../../../physics/friction';
import { SURFACE_LOOK } from './config';
import { VECTOR_COLORS, type ForceVisibility } from './vectors';

interface FrictionSceneBase {
  mass: number;
  surface: SurfaceId;
  angleDeg: number;
  muS: number;
  muK: number;
  time: number;
  position: number;
  velocity: number;
  visibility: ForceVisibility;
}

export interface HorizontalRenderScene extends FrictionSceneBase {
  mode: 'horizontal';
  dynamics: HorizontalDynamics;
}

export interface InclineRenderScene extends FrictionSceneBase {
  mode: 'incline';
  dynamics: InclineDynamics;
}

export type FrictionRenderScene = HorizontalRenderScene | InclineRenderScene;

interface Point {
  x: number;
  y: number;
}

interface ArrowSpec {
  from: Point;
  dir: Point;
  magnitude: number;
  color: string;
  label: string;
}

const SKY = '#070c13';
const MAX_FORCE_ARROW = 76;
const PILL_HEIGHT = 18;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function hash(n: number): number {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function forceLength(magnitude: number, scaleMax: number): number {
  if (magnitude <= 0.02 || scaleMax <= 0) return 0;
  const ratio = clamp(magnitude / scaleMax, 0, 1);
  return Math.max(9, ratio * MAX_FORCE_ARROW);
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  focusY: number,
): void {
  ctx.fillStyle = SKY;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    width * 0.5,
    focusY - 30,
    12,
    width * 0.5,
    focusY - 30,
    Math.max(width * 0.62, 240),
  );
  glow.addColorStop(0, 'rgba(45, 98, 180, 0.17)');
  glow.addColorStop(0.55, 'rgba(30, 64, 118, 0.05)');
  glow.addColorStop(1, 'rgba(7, 12, 19, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.strokeStyle = 'rgba(122, 148, 176, 0.055)';
  ctx.lineWidth = 1;
  for (let x = 18; x < width; x += 36) {
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, height);
    ctx.stroke();
  }
  for (let y = 18; y < height; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(width, Math.round(y) + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  color: string,
  width = 2.4,
): void {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  if (length < 0.8) return;
  const ux = dx / length;
  const uy = dy / length;
  const head = Math.min(9, Math.max(5, length * 0.42));
  const baseX = to.x - ux * head * 0.82;
  const baseY = to.y - uy * head * 0.82;
  const px = -uy;
  const py = ux;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // A dark under-stroke keeps every arrow readable over the block and surface.
  ctx.strokeStyle = 'rgba(4, 9, 15, 0.62)';
  ctx.lineWidth = width + 3;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(baseX, baseY);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(baseX, baseY);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(baseX + px * head * 0.46, baseY + py * head * 0.46);
  ctx.lineTo(baseX - px * head * 0.46, baseY - py * head * 0.46);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  tip: Point,
  dir: Point,
  color: string,
  width: number,
  height: number,
): void {
  ctx.save();
  ctx.font = `600 9.5px ${MONO}`;
  const textWidth = ctx.measureText(text).width;
  const boxWidth = textWidth + 14;

  let x: number;
  if (dir.x > 0.25) x = tip.x + 7;
  else if (dir.x < -0.25) x = tip.x - 7 - boxWidth;
  else x = tip.x - boxWidth / 2;

  let y: number;
  if (dir.y > 0.35) y = tip.y + 7;
  else if (dir.y < -0.35) y = tip.y - 7 - PILL_HEIGHT;
  else y = tip.y - PILL_HEIGHT / 2;

  x = clamp(x, 6, Math.max(6, width - boxWidth - 6));
  y = clamp(y, 6, Math.max(6, height - PILL_HEIGHT - 6));

  roundedRect(ctx, x, y, boxWidth, PILL_HEIGHT, 6);
  ctx.fillStyle = 'rgba(5, 10, 17, 0.88)';
  ctx.fill();
  ctx.strokeStyle = hexAlpha(color, 0.55);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#eaf2ff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 7, y + PILL_HEIGHT / 2 + 0.5);
  ctx.restore();
}

function drawArrowSpecs(
  ctx: CanvasRenderingContext2D,
  specs: readonly ArrowSpec[],
  scaleMax: number,
  width: number,
  height: number,
): void {
  const drawn: { spec: ArrowSpec; to: Point; dir: Point }[] = [];

  for (const spec of specs) {
    const length = forceLength(spec.magnitude, scaleMax);
    if (length <= 0) continue;
    const to = {
      x: spec.from.x + spec.dir.x * length,
      y: spec.from.y + spec.dir.y * length,
    };
    drawVectorArrow(ctx, spec.from, to, spec.color, 2.5);
    drawn.push({ spec, to, dir: spec.dir });
  }

  // Labels are drawn after every arrow so no shaft can cover a value.
  for (const item of drawn) {
    drawPill(ctx, item.spec.label, item.to, item.dir, item.spec.color, width, height);
  }
}

function drawSurfacePattern(
  ctx: CanvasRenderingContext2D,
  surface: SurfaceId,
  look: (typeof SURFACE_LOOK)[SurfaceId],
  xOfWorld: (world: number) => number,
  minWorld: number,
  maxWorld: number,
  yTop: number,
  bandHeight: number,
): void {
  const line = (x1: number, y1: number, x2: number, y2: number, color: string, width = 1) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  if (surface === 'ice') {
    const step = 0.9;
    for (let s = Math.floor(minWorld / step) * step; s <= maxWorld; s += step) {
      const x = xOfWorld(s);
      line(x - 18, yTop + 9, x + 16, yTop + 9, hexAlpha(look.highlight, 0.22), 1);
      line(x - 6, yTop + 19, x + 24, yTop + 19, hexAlpha(look.highlight, 0.12), 1);
      line(x - 14, yTop + 31, x + 4, yTop + 31, hexAlpha(look.highlight, 0.1), 1);
    }
  } else if (surface === 'wood') {
    const joints = 0.65;
    for (let s = Math.floor(minWorld / joints) * joints; s <= maxWorld; s += joints) {
      const x = xOfWorld(s);
      line(x, yTop + 2, x, yTop + bandHeight - 3, hexAlpha(look.deep, 0.72), 1.2);
    }
    const grain = 0.23;
    for (let s = Math.floor(minWorld / grain) * grain; s <= maxWorld; s += grain) {
      const x = xOfWorld(s);
      const row = Math.floor(hash(s * 13.7) * 3);
      const y = yTop + 10 + row * 9;
      line(x - 7, y, x + 8, y + (hash(s * 3.1) - 0.5) * 2, hexAlpha(look.highlight, 0.13), 1);
    }
  } else if (surface === 'concrete') {
    const step = 0.2;
    for (let s = Math.floor(minWorld / step) * step; s <= maxWorld; s += step) {
      const x = xOfWorld(s);
      const r1 = hash(s * 17.3);
      const r2 = hash(s * 7.9 + 4.1);
      const y = yTop + 7 + r1 * Math.max(bandHeight - 18, 12);
      line(x, y, x + 2.5 + r2 * 3.5, y + (r2 - 0.5) * 2.4, hexAlpha(look.highlight, 0.2), 1);
      if (r1 > 0.62) {
        line(x + 7, y + 5, x + 12, y + 4, hexAlpha(look.deep, 0.5), 1.2);
      }
    }
  } else if (surface === 'rubber') {
    const step = 0.26;
    for (let s = Math.floor(minWorld / step) * step; s <= maxWorld; s += step) {
      const x = xOfWorld(s);
      for (let row = 0; row < 2; row += 1) {
        const y = yTop + 9 + row * 15;
        line(x - 4, y, x, y + 6, hexAlpha(look.highlight, 0.17), 1.1);
        line(x, y + 6, x - 4, y + 12, hexAlpha(look.highlight, 0.17), 1.1);
      }
    }
  } else {
    const step = 0.55;
    for (let s = Math.floor(minWorld / step) * step; s <= maxWorld; s += step) {
      const x = xOfWorld(s);
      line(x, yTop + 2, x, yTop + bandHeight - 2, hexAlpha(look.highlight, 0.16), 1);
      ctx.fillStyle = hexAlpha(look.highlight, 0.4);
      ctx.beginPath();
      ctx.arc(x, yTop + 13, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    line(
      xOfWorld(minWorld),
      yTop + bandHeight * 0.62,
      xOfWorld(maxWorld),
      yTop + bandHeight * 0.62,
      hexAlpha(look.highlight, 0.08),
      1,
    );
  }
}

function drawBlock(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  blockWidth: number,
  blockHeight: number,
  mass: number,
): void {
  // Soft contact shadow on the surface.
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(baseX, baseY + 2.5, blockWidth * 0.56, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = 'rgba(63, 224, 207, 0.25)';
  ctx.shadowBlur = 16;
  roundedRect(
    ctx,
    baseX - blockWidth / 2,
    baseY - blockHeight,
    blockWidth,
    blockHeight,
    Math.max(6, blockWidth * 0.12),
  );
  const body = ctx.createLinearGradient(0, baseY - blockHeight, 0, baseY);
  body.addColorStop(0, '#325b8f');
  body.addColorStop(0.48, '#1e3c64');
  body.addColorStop(1, '#11253e');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(139, 188, 255, 0.62)';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Top bevel highlight.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(baseX - blockWidth / 2 + 8, baseY - blockHeight + 2.5);
  ctx.lineTo(baseX + blockWidth / 2 - 8, baseY - blockHeight + 2.5);
  ctx.stroke();

  // Bottom accent strip.
  ctx.strokeStyle = 'rgba(63, 224, 207, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(baseX - blockWidth / 2 + 6, baseY - 3);
  ctx.lineTo(baseX + blockWidth / 2 - 6, baseY - 3);
  ctx.stroke();

  const fontSize = Math.max(8.5, Math.min(11, blockWidth * 0.14));
  ctx.font = `700 ${fontSize}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f2f8ff';
  ctx.fillText(`${mass.toFixed(1)} kg`, baseX, baseY - blockHeight / 2 + 0.5);
  ctx.restore();
}

function formatTick(value: number, digits: number): string {
  const safe = Math.abs(value) < 1e-9 ? 0 : value;
  return safe.toFixed(digits).replace('-', '−');
}

function drawKinematicsHud(
  ctx: CanvasRenderingContext2D,
  width: number,
  scene: FrictionRenderScene,
): void {
  const { dynamics, visibility } = scene;
  const rows: { symbol: string; value: number; unit: string; color: string; dir: Point }[] = [];

  const unitUp: Point =
    dynamics.mode === 'incline'
      ? { x: Math.cos(dynamics.angleRad), y: -Math.sin(dynamics.angleRad) }
      : { x: 1, y: 0 };

  if (visibility.velocity && Math.abs(dynamics.velocity) > 0.0005) {
    const sign = dynamics.velocity > 0 ? 1 : -1;
    rows.push({
      symbol: 'v',
      value: dynamics.velocity,
      unit: 'm/s',
      color: VECTOR_COLORS.velocity,
      dir: { x: unitUp.x * sign, y: unitUp.y * sign },
    });
  }
  if (visibility.acceleration && Math.abs(dynamics.acceleration) > 0.0005) {
    const sign = dynamics.acceleration > 0 ? 1 : -1;
    rows.push({
      symbol: 'a',
      value: dynamics.acceleration,
      unit: 'm/s²',
      color: VECTOR_COLORS.acceleration,
      dir: { x: unitUp.x * sign, y: unitUp.y * sign },
    });
  }
  if (rows.length === 0) return;

  const compact = width < 520;
  const x = 14;
  const y = 12;
  const boxWidth = compact ? 202 : 246;
  const rowHeight = compact ? 36 : 40;
  const padY = compact ? 7 : 8;
  const boxHeight = padY * 2 + rows.length * rowHeight;
  const maxArrow = scene.mode === 'incline' ? (compact ? 24 : 34) : compact ? 36 : 54;
  const arrowAnchorX = x + boxWidth - (maxArrow + 8);

  ctx.save();
  roundedRect(ctx, x, y, boxWidth, boxHeight, 10);
  ctx.fillStyle = 'rgba(5, 10, 17, 0.8)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 180, 214, 0.24)';
  ctx.lineWidth = 1;
  ctx.stroke();

  rows.forEach((row, index) => {
    const rowY = y + padY + index * rowHeight + rowHeight / 2;
    ctx.font = `700 9.5px ${MONO}`;
    ctx.fillStyle = row.color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.symbol, x + 11, rowY);

    ctx.fillStyle = '#e9f2ff';
    ctx.font = `600 9.5px ${MONO}`;
    ctx.fillText(`${Math.abs(row.value).toFixed(2)} ${row.unit}`, x + 25, rowY);

    const length = Math.max(
      8,
      Math.min(1, Math.abs(row.value) / 6) * maxArrow,
    );
    const from = { x: arrowAnchorX, y: rowY };
    const to = {
      x: arrowAnchorX + row.dir.x * length,
      y: rowY + row.dir.y * length,
    };
    drawVectorArrow(ctx, from, to, row.color, 2);
  });
  ctx.restore();
}

function drawHorizontalScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: HorizontalRenderScene,
): void {
  const dynamics = scene.dynamics;
  const look = SURFACE_LOOK[scene.surface];
  const groundY = height - 132;
  const rulerY = height - 22;
  const pxPerMetre = clamp(width / 12, 40, 64);
  const deadZone = width < 520 ? 0.85 : 1.25;
  const camera =
    scene.position > deadZone
      ? scene.position - deadZone
      : scene.position < -deadZone
        ? scene.position + deadZone
        : 0;
  const blockX = width / 2 + (scene.position - camera) * pxPerMetre;
  const blockWidth = clamp(44 + 11 * Math.cbrt(scene.mass), 46, 86);
  const blockHeight = blockWidth * 0.72;
  const blockTop = groundY - blockHeight;
  const blockCenterY = groundY - blockHeight / 2;
  const bandBottom = rulerY - 8;

  drawBackdrop(ctx, width, height, groundY);

  // Surface band.
  const band = ctx.createLinearGradient(0, groundY, 0, bandBottom);
  band.addColorStop(0, look.base);
  band.addColorStop(0.38, look.deep);
  band.addColorStop(1, 'rgba(7, 12, 19, 0.97)');
  ctx.fillStyle = band;
  ctx.fillRect(0, groundY, width, bandBottom - groundY);

  const surfaceGlow = ctx.createLinearGradient(0, groundY - 18, 0, groundY);
  surfaceGlow.addColorStop(0, hexAlpha(look.color, 0));
  surfaceGlow.addColorStop(1, hexAlpha(look.color, 0.12));
  ctx.fillStyle = surfaceGlow;
  ctx.fillRect(0, groundY - 18, width, 18);

  const halfWorld = width / (2 * pxPerMetre);
  const xOfWorld = (world: number) => width / 2 + (world - camera) * pxPerMetre;
  drawSurfacePattern(
    ctx,
    scene.surface,
    look,
    xOfWorld,
    camera - halfWorld - 1,
    camera + halfWorld + 1,
    groundY,
    bandBottom - groundY,
  );

  ctx.save();
  ctx.strokeStyle = hexAlpha(look.color, 0.25);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.stroke();
  ctx.strokeStyle = hexAlpha(look.color, 0.95);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(width, groundY);
  ctx.stroke();
  ctx.restore();

  // Position ruler.
  const rawStep = (halfWorld * 2) / 6;
  const step = niceStep(rawStep);
  const digits = step < 1 ? 1 : 0;
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 180, 214, 0.24)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, rulerY);
  ctx.lineTo(width, rulerY);
  ctx.stroke();
  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const firstTick = Math.ceil((camera - halfWorld) / step) * step;
  for (let world = firstTick; world <= camera + halfWorld + 1e-6; world += step) {
    const x = xOfWorld(world);
    ctx.strokeStyle = 'rgba(148, 180, 214, 0.35)';
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, rulerY - 5);
    ctx.lineTo(Math.round(x) + 0.5, rulerY + 1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(156, 173, 193, 0.74)';
    ctx.fillText(formatTick(world, digits), x, rulerY + 4);
  }

  const markerX = clamp(blockX, 8, width - 8);
  ctx.fillStyle = '#3fe0cf';
  ctx.beginPath();
  ctx.moveTo(markerX, rulerY - 3);
  ctx.lineTo(markerX - 4.5, rulerY - 10);
  ctx.lineTo(markerX + 4.5, rulerY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawBlock(ctx, blockX, groundY, blockWidth, blockHeight, scene.mass);

  const scaleMax = Math.max(
    Math.abs(dynamics.appliedForce),
    Math.abs(dynamics.friction),
    dynamics.normal,
    dynamics.weight,
    Math.abs(dynamics.net),
    1e-6,
  );

  const specs: ArrowSpec[] = [];
  const visibility = scene.visibility;

  if (visibility.applied && Math.abs(dynamics.appliedForce) > 0.02) {
    const sign = dynamics.appliedForce > 0 ? 1 : -1;
    specs.push({
      from: { x: blockX, y: blockCenterY },
      dir: { x: sign, y: 0 },
      magnitude: Math.abs(dynamics.appliedForce),
      color: VECTOR_COLORS.applied,
      label: `F ${Math.abs(dynamics.appliedForce).toFixed(1)} N`,
    });
  }
  if (visibility.friction && Math.abs(dynamics.friction) > 0.02) {
    const sign = dynamics.friction > 0 ? 1 : -1;
    specs.push({
      from: { x: blockX, y: blockCenterY + 22 },
      dir: { x: sign, y: 0 },
      magnitude: Math.abs(dynamics.friction),
      color: VECTOR_COLORS.friction,
      label: `f ${Math.abs(dynamics.friction).toFixed(1)} N`,
    });
  }
  if (visibility.net && Math.abs(dynamics.net) > 0.02) {
    const sign = dynamics.net > 0 ? 1 : -1;
    specs.push({
      from: { x: blockX, y: blockCenterY - 22 },
      dir: { x: sign, y: 0 },
      magnitude: Math.abs(dynamics.net),
      color: VECTOR_COLORS.net,
      label: `ΣF ${Math.abs(dynamics.net).toFixed(1)} N`,
    });
  }
  if (visibility.normal && dynamics.normal > 0.02) {
    specs.push({
      from: { x: blockX, y: blockTop },
      dir: { x: 0, y: -1 },
      magnitude: dynamics.normal,
      color: VECTOR_COLORS.normal,
      label: `N ${dynamics.normal.toFixed(1)} N`,
    });
  }
  if (visibility.gravity && dynamics.weight > 0.02) {
    specs.push({
      from: { x: blockX, y: groundY },
      dir: { x: 0, y: 1 },
      magnitude: dynamics.weight,
      color: VECTOR_COLORS.gravity,
      label: `mg ${dynamics.weight.toFixed(1)} N`,
    });
  }

  drawArrowSpecs(ctx, specs, scaleMax, width, height);
  drawKinematicsHud(ctx, width, scene);
}

function drawInclineScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: InclineRenderScene,
): void {
  const dynamics = scene.dynamics;
  const look = SURFACE_LOOK[scene.surface];
  const rad = dynamics.angleRad;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const up: Point = { x: cos, y: -sin };
  const normalDir: Point = { x: -sin, y: -cos };
  const pxPerMetre = clamp(width / 13, 36, 56);
  const deadZone = width < 520 ? 0.8 : 1.15;
  const camera =
    scene.position > deadZone
      ? scene.position - deadZone
      : scene.position < -deadZone
        ? scene.position + deadZone
        : 0;
  const anchor: Point = { x: width / 2, y: height * 0.48 };
  const blockWidth = clamp(44 + 11 * Math.cbrt(scene.mass), 46, 86);
  const blockHeight = blockWidth * 0.72;
  const localX = (scene.position - camera) * pxPerMetre;
  const contact: Point = {
    x: anchor.x + localX * up.x,
    y: anchor.y + localX * up.y,
  };
  const center: Point = {
    x: contact.x + normalDir.x * (blockHeight / 2),
    y: contact.y + normalDir.y * (blockHeight / 2),
  };
  const xOfWorld = (world: number) => (world - camera) * pxPerMetre;
  const halfWorld = (width + height) / pxPerMetre + 3;

  drawBackdrop(ctx, width, height, anchor.y);

  // The slope, its surface texture and the plane below it are drawn in a
  // rotated frame where the slope is horizontal.
  ctx.save();
  ctx.translate(anchor.x, anchor.y);
  ctx.rotate(-rad);

  ctx.fillStyle = look.deep;
  ctx.fillRect(-width * 3, 0, width * 6, height * 4);

  const plane = ctx.createLinearGradient(0, 0, 0, 170);
  plane.addColorStop(0, look.base);
  plane.addColorStop(0.32, look.deep);
  plane.addColorStop(1, 'rgba(7, 12, 19, 0.94)');
  ctx.fillStyle = plane;
  ctx.fillRect(-width * 3, 0, width * 6, 170);

  drawSurfacePattern(
    ctx,
    scene.surface,
    look,
    xOfWorld,
    camera - halfWorld,
    camera + halfWorld,
    0,
    64,
  );

  // Glow and top line of the slope.
  ctx.strokeStyle = hexAlpha(look.color, 0.24);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-width * 3, 0);
  ctx.lineTo(width * 3, 0);
  ctx.stroke();
  ctx.strokeStyle = hexAlpha(look.color, 0.95);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-width * 3, 0);
  ctx.lineTo(width * 3, 0);
  ctx.stroke();

  // Small ticks every metre along the slope.
  ctx.strokeStyle = 'rgba(233, 239, 248, 0.24)';
  ctx.lineWidth = 1;
  for (let world = Math.ceil(camera - halfWorld); world <= camera + halfWorld; world += 1) {
    const x = xOfWorld(world);
    ctx.beginPath();
    ctx.moveTo(x, -4);
    ctx.lineTo(x, 4);
    ctx.stroke();
  }
  ctx.restore();

  // Upright ruler labels above the slope.
  const rulerStep = niceStep((halfWorld * 2) / 9);
  const rulerDigits = rulerStep < 1 ? 1 : 0;
  ctx.save();
  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(156, 173, 193, 0.72)';
  for (
    let world = Math.ceil((camera - halfWorld) / rulerStep) * rulerStep;
    world <= camera + halfWorld;
    world += rulerStep
  ) {
    const lx = (world - camera) * pxPerMetre;
    const labelLocalY = -17;
    const sx = anchor.x + lx * cos + labelLocalY * sin;
    const sy = anchor.y - lx * sin + labelLocalY * cos;
    if (sx < 16 || sx > width - 16 || sy < 12 || sy > height - 12) continue;
    ctx.fillText(formatTick(world, rulerDigits), sx, sy);
  }
  ctx.restore();

  // Block resting on the slope, rotated to sit flat on the surface.
  ctx.save();
  ctx.translate(contact.x, contact.y);
  ctx.rotate(-rad);
  drawBlock(ctx, 0, 0, blockWidth, blockHeight, scene.mass);
  ctx.restore();

  const scaleMax = Math.max(
    dynamics.weight,
    dynamics.normal,
    dynamics.parallel,
    dynamics.perpendicular,
    Math.abs(dynamics.friction),
    Math.abs(dynamics.net),
    1e-6,
  );

  const alongNormal = (offset: number): Point => ({
    x: center.x + normalDir.x * offset,
    y: center.y + normalDir.y * offset,
  });
  const alongSlope = (offset: number): Point => ({
    x: center.x + up.x * offset,
    y: center.y + up.y * offset,
  });

  const specs: ArrowSpec[] = [];
  const visibility = scene.visibility;

  if (visibility.gravity && dynamics.weight > 0.02) {
    specs.push({
      from: center,
      dir: { x: 0, y: 1 },
      magnitude: dynamics.weight,
      color: VECTOR_COLORS.gravity,
      label: `mg ${dynamics.weight.toFixed(1)} N`,
    });
  }
  if (visibility.normal && dynamics.normal > 0.02) {
    specs.push({
      from: alongSlope(-10),
      dir: normalDir,
      magnitude: dynamics.normal,
      color: VECTOR_COLORS.normal,
      label: `N ${dynamics.normal.toFixed(1)} N`,
    });
  }
  if (visibility.perpendicular && dynamics.perpendicular > 0.02) {
    specs.push({
      from: alongSlope(10),
      dir: { x: -normalDir.x, y: -normalDir.y },
      magnitude: dynamics.perpendicular,
      color: VECTOR_COLORS.perpendicular,
      label: `mg⊥ ${dynamics.perpendicular.toFixed(1)} N`,
    });
  }
  if (visibility.friction && Math.abs(dynamics.friction) > 0.02) {
    const sign = dynamics.friction > 0 ? 1 : -1;
    specs.push({
      from: alongNormal(10),
      dir: { x: up.x * sign, y: up.y * sign },
      magnitude: Math.abs(dynamics.friction),
      color: VECTOR_COLORS.friction,
      label: `f ${Math.abs(dynamics.friction).toFixed(1)} N`,
    });
  }
  if (visibility.parallel && dynamics.parallel > 0.02) {
    specs.push({
      from: alongNormal(-10),
      dir: { x: -up.x, y: -up.y },
      magnitude: dynamics.parallel,
      color: VECTOR_COLORS.parallel,
      label: `mg∥ ${dynamics.parallel.toFixed(1)} N`,
    });
  }
  if (visibility.net && Math.abs(dynamics.net) > 0.02) {
    const sign = dynamics.net > 0 ? 1 : -1;
    specs.push({
      // Keep the net-force label clear of the parallel-component label.
      from: alongNormal(42),
      dir: { x: up.x * sign, y: up.y * sign },
      magnitude: Math.abs(dynamics.net),
      color: VECTOR_COLORS.net,
      label: `ΣF ${Math.abs(dynamics.net).toFixed(1)} N`,
    });
  }

  drawArrowSpecs(ctx, specs, scaleMax, width, height);

  // Angle and critical-angle pill.
  const line1 = `θ = ${dynamics.angleDeg.toFixed(1)}° · tan θ = ${dynamics.tanTheta.toFixed(3)}`;
  const line2 = `θc = ${dynamics.criticalAngleDeg.toFixed(2)}° · ${
    dynamics.staticConditionHolds ? 'static friction can hold' : 'too steep: slides'
  }`;
  ctx.save();
  ctx.font = `600 9.5px ${MONO}`;
  const pillWidth = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) + 22;
  const pillHeight = 40;
  const pillX = 14;
  const pillY = height - pillHeight - 12;
  roundedRect(ctx, pillX, pillY, pillWidth, pillHeight, 9);
  ctx.fillStyle = 'rgba(5, 10, 17, 0.84)';
  ctx.fill();
  ctx.strokeStyle = dynamics.staticConditionHolds
    ? 'rgba(91, 157, 255, 0.42)'
    : 'rgba(242, 180, 95, 0.52)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText(line1, pillX + 11, pillY + 13);
  ctx.fillStyle = dynamics.staticConditionHolds ? '#9bc2ff' : '#f2b45f';
  ctx.fillText(line2, pillX + 11, pillY + 28);
  ctx.restore();

  drawKinematicsHud(ctx, width, scene);
}

/**
 * Draw one frame of the friction simulator. The renderer only reads values
 * from the scene: every force, angle and acceleration comes from the physics
 * module. Geometry here is limited to screen layout.
 */
export function drawFrictionScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: FrictionRenderScene,
): void {
  ctx.clearRect(0, 0, width, height);
  if (scene.mode === 'incline') {
    drawInclineScene(ctx, width, height, scene);
  } else {
    drawHorizontalScene(ctx, width, height, scene);
  }
}

