import { MONO, hexAlpha, niceStep, roundedRect } from '../../../lib/canvas';
import { COLLISION_TRACK_HALF_WIDTH } from '../../../physics/collisions';
import type { ObjectId, ObjectShape } from './config';

/** Colours used for the vector overlays, shared by canvas, legend and key. */
export const VECTOR_COLORS = {
  velocity: '#e9eff8',
  momentum: '#f2b45f',
  impact: '#ff8b9e',
} as const;

const PALETTE = {
  sky: '#070c13',
  grid: 'rgba(122, 148, 176, 0.1)',
  gridStrong: 'rgba(122, 148, 176, 0.26)',
  track: '#263a52',
  trackGlow: 'rgba(91, 157, 255, 0.2)',
  trackFill: '#080e16',
  muted: 'rgba(160, 178, 198, 0.86)',
  dim: 'rgba(120, 142, 166, 0.66)',
  before: '#8bbcff',
  after: '#6ee7a8',
  none: '#f2b45f',
} as const;

export interface RenderObject {
  id: ObjectId;
  color: string;
  shape: ObjectShape;
  mass: number;
  /** Contact radius in metres. */
  radius: number;
  /** Centre position in metres. */
  position: number;
  /** Signed velocity in m/s. */
  velocity: number;
  /** Signed momentum in kg·m/s. */
  momentum: number;
}

export interface CollisionImpact {
  /** Contact point in metres. */
  x: number;
  /** Contact time in seconds. */
  time: number;
  /** Simulated seconds since contact; null before the impact. */
  since: number | null;
}

export interface CollisionScene {
  objects: readonly [RenderObject, RenderObject];
  willCollide: boolean;
  restitution: number;
  impact: CollisionImpact | null;
}

const MARGIN = 26;
const RULER_Y = 64;
const ROW_MOMENTUM_A = 112;
const ROW_MOMENTUM_B = 138;
const ROW_VELOCITY_A = 174;
const ROW_VELOCITY_B = 200;
/** Space kept below the track for the live object labels. */
const FLOOR = 100;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Mix a #rrggbb colour toward white (positive) or black (negative). */
function shade(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((part) => part + part)
          .join('')
      : clean;
  const value = parseInt(full, 16);
  if (Number.isNaN(value)) return hex;
  const target = amount >= 0 ? 255 : 0;
  const t = Math.min(Math.abs(amount), 1);
  const mix = (channel: number) => Math.round(channel + (target - channel) * t);
  const r = mix((value >> 16) & 255);
  const g = mix((value >> 8) & 255);
  const b = mix(value & 255);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Draw one frame of the collision track. The renderer only reads the state it
 * is given: positions, velocities and the impact instant all come from the
 * analytic solution.
 */
export function drawCollisionScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: CollisionScene,
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, width, height);

  const left = MARGIN;
  const right = width - MARGIN;
  const plotWidth = Math.max(width - MARGIN * 2, 40);
  const pxPerMetre = plotWidth / (COLLISION_TRACK_HALF_WIDTH * 2);
  const toX = (metres: number) => left + (metres + COLLISION_TRACK_HALF_WIDTH) * pxPerMetre;
  const trackY = height - FLOOR;

  // Backdrop wash.
  const glow = ctx.createLinearGradient(0, RULER_Y, 0, trackY);
  glow.addColorStop(0, 'rgba(91, 157, 255, 0.035)');
  glow.addColorStop(1, 'rgba(7, 12, 19, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(left, RULER_Y, plotWidth, trackY - RULER_Y);

  // Phase tag.
  const collided = scene.impact !== null && scene.impact.since !== null;
  const phaseText = collided ? 'AFTER IMPACT' : scene.willCollide ? 'BEFORE IMPACT' : 'NO COLLISION';
  const phaseColor = collided ? PALETTE.after : scene.willCollide ? PALETTE.before : PALETTE.none;
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = `600 9px ${MONO}`;
  ctx.fillStyle = phaseColor;
  ctx.beginPath();
  ctx.arc(left + 3, 24, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillText(phaseText, left + 12, 24.5);
  ctx.restore();

  drawRuler(ctx, toX, left, plotWidth, right);
  drawTrack(ctx, width, left, plotWidth, trackY, height, toX);

  const [objectA, objectB] = scene.objects;
  const pixelRadius = (object: RenderObject) => object.radius * pxPerMetre;
  const centreY = (object: RenderObject) => trackY - pixelRadius(object) - 3;

  // Position guides from the ruler down to each object.
  for (const object of scene.objects) {
    const x = toX(object.position);
    if (x < left - 4 || x > right + 4) continue;
    ctx.save();
    ctx.strokeStyle = hexAlpha(object.color, 0.3);
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, RULER_Y + 8);
    ctx.lineTo(Math.round(x) + 0.5, centreY(object) - pixelRadius(object) - 4);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = object.color;
    ctx.beginPath();
    ctx.moveTo(x, RULER_Y + 9);
    ctx.lineTo(x - 4.2, RULER_Y + 2);
    ctx.lineTo(x + 4.2, RULER_Y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawImpact(ctx, scene, toX, trackY, left, plotWidth, centreY, pixelRadius);

  // Motion streaks and then the objects themselves.
  for (const object of scene.objects) {
    const x = toX(object.position);
    const y = centreY(object);
    const r = pixelRadius(object);
    if (Math.abs(object.velocity) > 0.05) {
      const direction = Math.sign(object.velocity);
      const streak = r + 8 + Math.min(Math.abs(object.velocity), 15) * 2.2;
      const gradient = ctx.createLinearGradient(x - direction * streak, y, x, y);
      gradient.addColorStop(0, hexAlpha(object.color, 0));
      gradient.addColorStop(1, hexAlpha(object.color, 0.24));
      ctx.save();
      ctx.strokeStyle = gradient;
      ctx.lineWidth = Math.max(r * 0.85, 5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - direction * streak, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
    }
    drawObject(ctx, x, y, r, object);
  }

  const momentumScale = Math.max(
    Math.abs(objectA.momentum),
    Math.abs(objectB.momentum),
    1e-6,
  );
  const velocityScale = Math.max(Math.abs(objectA.velocity), Math.abs(objectB.velocity), 1e-6);

  // Momentum vectors.
  drawVectorRow(ctx, {
    x: toX(objectA.position),
    y: ROW_MOMENTUM_A,
    value: objectA.momentum,
    scale: momentumScale,
    minLength: 18,
    maxLength: 72,
    color: VECTOR_COLORS.momentum,
    symbol: 'pA',
    unit: 'kg·m/s',
    left,
    right,
    zeroText: 'pA = 0 kg·m/s',
  });
  drawVectorRow(ctx, {
    x: toX(objectB.position),
    y: ROW_MOMENTUM_B,
    value: objectB.momentum,
    scale: momentumScale,
    minLength: 18,
    maxLength: 72,
    color: VECTOR_COLORS.momentum,
    symbol: 'pB',
    unit: 'kg·m/s',
    left,
    right,
    zeroText: 'pB = 0 kg·m/s',
  });

  // Velocity vectors.
  drawVectorRow(ctx, {
    x: toX(objectA.position),
    y: ROW_VELOCITY_A,
    value: objectA.velocity,
    scale: velocityScale,
    minLength: 18,
    maxLength: 66,
    color: VECTOR_COLORS.velocity,
    symbol: 'vA',
    unit: 'm/s',
    left,
    right,
    zeroText: 'vA = 0 m/s',
  });
  drawVectorRow(ctx, {
    x: toX(objectB.position),
    y: ROW_VELOCITY_B,
    value: objectB.velocity,
    scale: velocityScale,
    minLength: 18,
    maxLength: 66,
    color: VECTOR_COLORS.velocity,
    symbol: 'vB',
    unit: 'm/s',
    left,
    right,
    zeroText: 'vB = 0 m/s',
  });

  drawObjectInfo(ctx, objectA, left, trackY + 26, 'left', left, right, trackY + 46, width < 560);
  drawObjectInfo(
    ctx,
    objectB,
    width < 560 ? left : right,
    width < 560 ? trackY + 46 : trackY + 26,
    width < 560 ? 'left' : 'right',
    left,
    right,
    trackY + 46,
    false,
  );
}

function drawRuler(
  ctx: CanvasRenderingContext2D,
  toX: (metres: number) => number,
  left: number,
  plotWidth: number,
  right: number,
): void {
  const step = niceStep(COLLISION_TRACK_HALF_WIDTH / 5);
  const digits = step < 1 ? 1 : 0;
  ctx.save();
  ctx.strokeStyle = PALETTE.gridStrong;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, Math.round(RULER_Y) + 0.5);
  ctx.lineTo(left + plotWidth, Math.round(RULER_Y) + 0.5);
  ctx.stroke();

  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  for (
    let value = -COLLISION_TRACK_HALF_WIDTH;
    value <= COLLISION_TRACK_HALF_WIDTH + 1e-6;
    value += step
  ) {
    const x = toX(value);
    ctx.strokeStyle = PALETTE.gridStrong;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, RULER_Y - 4);
    ctx.lineTo(Math.round(x) + 0.5, RULER_Y + 4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(value.toFixed(digits), x, RULER_Y - 7);
  }

  ctx.fillStyle = PALETTE.dim;
  ctx.font = `600 9px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('POSITION / m  ·  RIGHT IS POSITIVE', right, RULER_Y - 26);
  ctx.restore();
}

function drawTrack(
  ctx: CanvasRenderingContext2D,
  width: number,
  left: number,
  plotWidth: number,
  trackY: number,
  height: number,
  toX: (metres: number) => number,
): void {
  ctx.save();
  ctx.fillStyle = PALETTE.trackFill;
  ctx.fillRect(0, trackY, width, height - trackY);

  // Vertical grid lines behind the track.
  const step = niceStep(COLLISION_TRACK_HALF_WIDTH / 5);
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  for (
    let value = -COLLISION_TRACK_HALF_WIDTH;
    value <= COLLISION_TRACK_HALF_WIDTH + 1e-6;
    value += step
  ) {
    const x = Math.round(toX(value)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, RULER_Y + 8);
    ctx.lineTo(x, trackY);
    ctx.stroke();
  }

  // Track surface.
  const surface = ctx.createLinearGradient(0, trackY - 2, 0, trackY + 10);
  surface.addColorStop(0, 'rgba(91, 157, 255, 0.12)');
  surface.addColorStop(1, 'rgba(8, 14, 22, 0)');
  ctx.fillStyle = surface;
  ctx.fillRect(left, trackY, plotWidth, 12);

  ctx.strokeStyle = PALETTE.track;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, Math.round(trackY) + 0.5);
  ctx.lineTo(left + plotWidth, Math.round(trackY) + 0.5);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.trackGlow;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, Math.round(trackY) + 2.5);
  ctx.lineTo(left + plotWidth, Math.round(trackY) + 2.5);
  ctx.stroke();

  // Hatch marks just below the surface.
  ctx.strokeStyle = 'rgba(80, 108, 136, 0.26)';
  for (let x = left + 4; x < left + plotWidth; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, trackY + 8);
    ctx.lineTo(x + 5, trackY + 3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawImpact(
  ctx: CanvasRenderingContext2D,
  scene: CollisionScene,
  toX: (metres: number) => number,
  trackY: number,
  left: number,
  plotWidth: number,
  centreY: (object: RenderObject) => number,
  pixelRadius: (object: RenderObject) => number,
): void {
  const impact = scene.impact;
  if (!impact || impact.since === null) return;
  const ix = toX(impact.x);
  if (ix < left - 3 || ix > left + plotWidth + 3) return;
  const [objectA, objectB] = scene.objects;
  const contactY = Math.max(
    18,
    (centreY(objectA) + centreY(objectB)) / 2 - Math.min(pixelRadius(objectA), pixelRadius(objectB)) * 0.25,
  );

  // Dashed line through the contact point.
  ctx.save();
  ctx.strokeStyle = hexAlpha(VECTOR_COLORS.impact, 0.52);
  ctx.setLineDash([4, 5]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.round(ix) + 0.5, RULER_Y + 6);
  ctx.lineTo(Math.round(ix) + 0.5, trackY + 8);
  ctx.stroke();
  ctx.restore();

  // Expanding burst for the first half second of simulated time.
  const since = impact.since;
  if (since <= 0.5) {
    const progress = Math.max(since, 0) / 0.5;
    const alpha = 1 - progress;
    const ringRadius = 7 + progress * 30;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = VECTOR_COLORS.impact;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ix, contactY, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 1.5;
    for (let index = 0; index < 8; index += 1) {
      const angle = (Math.PI / 4) * index + 0.2;
      const inner = 12 + progress * 26;
      const outer = inner + 8 + progress * 6;
      ctx.beginPath();
      ctx.moveTo(ix + Math.cos(angle) * inner, contactY + Math.sin(angle) * inner);
      ctx.lineTo(ix + Math.cos(angle) * outer, contactY + Math.sin(angle) * outer);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Persistent marker at the contact point.
  ctx.save();
  ctx.translate(ix, contactY);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = 'rgba(255, 139, 158, 0.95)';
  ctx.fillRect(-3.3, -3.3, 6.6, 6.6);
  ctx.strokeStyle = 'rgba(7, 12, 19, 0.9)';
  ctx.lineWidth = 1;
  ctx.strokeRect(-3.3, -3.3, 6.6, 6.6);
  ctx.restore();

  // Impact pill under the ruler.
  const label = `IMPACT · t = ${impact.time.toFixed(2)} s`;
  ctx.save();
  ctx.font = `600 9px ${MONO}`;
  const pillWidth = ctx.measureText(label).width + 20;
  const pillHeight = 18;
  const pillX = clamp(ix - pillWidth / 2, left, left + plotWidth - pillWidth);
  const pillY = RULER_Y + 10;
  roundedRect(ctx, pillX, pillY, pillWidth, pillHeight, 6);
  ctx.fillStyle = 'rgba(255, 139, 158, 0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 139, 158, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffb9c5';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, pillX + 10, pillY + pillHeight / 2 + 0.5);
  ctx.restore();
}

function drawObject(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  object: RenderObject,
): void {
  const rPx = Math.max(r, 3);
  ctx.save();
  ctx.shadowColor = hexAlpha(object.color, 0.5);
  ctx.shadowBlur = 16;

  if (object.shape === 'square') {
    const side = rPx * 2;
    const gradient = ctx.createLinearGradient(0, y - rPx, 0, y + rPx);
    gradient.addColorStop(0, shade(object.color, 0.36));
    gradient.addColorStop(0.55, object.color);
    gradient.addColorStop(1, shade(object.color, -0.32));
    roundedRect(ctx, x - rPx, y - rPx, side, side, Math.max(3, rPx * 0.2));
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.moveTo(x - rPx + Math.max(4, rPx * 0.28), y - rPx + 2);
    ctx.lineTo(x + rPx - Math.max(4, rPx * 0.28), y - rPx + 2);
    ctx.stroke();
  } else if (object.shape === 'sphere') {
    const gradient = ctx.createRadialGradient(
      x - rPx * 0.32,
      y - rPx * 0.38,
      rPx * 0.06,
      x,
      y,
      rPx * 1.06,
    );
    gradient.addColorStop(0, shade(object.color, 0.78));
    gradient.addColorStop(0.34, shade(object.color, 0.2));
    gradient.addColorStop(0.78, object.color);
    gradient.addColorStop(1, shade(object.color, -0.56));
    ctx.beginPath();
    ctx.arc(x, y, rPx, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(
      x - rPx * 0.34,
      y - rPx * 0.4,
      rPx * 0.22,
      rPx * 0.13,
      -0.6,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.fill();
  } else {
    const gradient = ctx.createLinearGradient(0, y - rPx, 0, y + rPx);
    gradient.addColorStop(0, shade(object.color, 0.34));
    gradient.addColorStop(0.55, object.color);
    gradient.addColorStop(1, shade(object.color, -0.3));
    ctx.beginPath();
    ctx.arc(x, y, rPx, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const fontSize = Math.max(9, Math.min(15, Math.round(rPx * 0.9)));
  ctx.font = `700 ${fontSize}px ${MONO}`;
  if (rPx >= 11) {
    ctx.strokeStyle = 'rgba(4, 10, 16, 0.72)';
    ctx.lineWidth = 3;
    ctx.strokeText(object.id, x, y + 0.5);
    ctx.fillStyle = '#f6faff';
    ctx.fillText(object.id, x, y + 0.5);
  } else {
    ctx.font = `700 10px ${MONO}`;
    ctx.fillStyle = shade(object.color, 0.32);
    ctx.fillText(object.id, x, y - rPx - 9);
  }
  ctx.restore();
}

interface VectorRowOptions {
  x: number;
  y: number;
  value: number;
  scale: number;
  minLength: number;
  maxLength: number;
  color: string;
  symbol: string;
  unit: string;
  left: number;
  right: number;
  zeroText: string;
}

function drawVectorRow(ctx: CanvasRenderingContext2D, options: VectorRowOptions): void {
  const { x, y, value, scale, minLength, maxLength, color, symbol, unit, left, right } = options;
  const text =
    Math.abs(value) < 0.005
      ? options.zeroText
      : `${symbol} = ${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(2)} ${unit}`;
  ctx.save();
  ctx.font = `600 9px ${MONO}`;
  const textWidth = ctx.measureText(text).width;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';

  if (Math.abs(value) < 0.005) {
    const tx = clamp(x, left + textWidth / 2, right - textWidth / 2);
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(text, tx, y - 7);
    ctx.restore();
    return;
  }

  const direction = Math.sign(value);
  const length = minLength + Math.min(Math.abs(value) / Math.max(scale, 1e-9), 1) * maxLength;
  const end = x + direction * length;
  drawArrow(ctx, x, y, end, color, 2, 7);

  const labelX = clamp(x + (direction * length) / 2, left + textWidth / 2, right - textWidth / 2);
  ctx.fillStyle = color;
  ctx.fillText(text, labelX, y - 6);
  ctx.restore();
}

function drawObjectInfo(
  ctx: CanvasRenderingContext2D,
  object: RenderObject,
  x: number,
  y: number,
  align: 'left' | 'right',
  left: number,
  right: number,
  maxY: number,
  compact: boolean,
): void {
  const rowY = compact ? Math.min(y, maxY) : y;
  const name = `OBJECT ${object.id}`;
  const detail = ` · ${object.mass.toFixed(1)} kg · x = ${object.position.toFixed(2)} m`;
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = `600 10px ${MONO}`;
  const nameWidth = ctx.measureText(name).width;
  ctx.font = `500 9.5px ${MONO}`;
  const detailWidth = ctx.measureText(detail).width;
  const total = 11 + nameWidth + detailWidth;

  let cursor: number;
  if (align === 'right') {
    cursor = clamp(x - total, left, right);
  } else {
    cursor = clamp(x, left, Math.max(left, right - total));
  }

  ctx.fillStyle = object.color;
  ctx.beginPath();
  ctx.arc(cursor + 3, rowY, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `600 10px ${MONO}`;
  ctx.fillStyle = object.color;
  ctx.textAlign = 'left';
  ctx.fillText(name, cursor + 11, rowY + 0.5);

  ctx.font = `500 9.5px ${MONO}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(detail, cursor + 11 + nameWidth, rowY + 0.5);
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y: number,
  x2: number,
  color: string,
  width: number,
  head: number,
): void {
  const direction = Math.sign(x2 - x1);
  if (direction === 0) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2 - direction * head * 0.7, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y);
  ctx.lineTo(x2 - direction * head, y - head * 0.5);
  ctx.lineTo(x2 - direction * head, y + head * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
