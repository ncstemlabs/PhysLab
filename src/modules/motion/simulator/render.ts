import { MONO, hexAlpha, niceStep, roundedRect } from '../../../lib/canvas';
import { formatNumber, signedFixed } from '../../../lib/format';
import {
  MOTION_POSITION_MAX,
  MOTION_POSITION_MIN,
  positionAt,
  type MotionParams,
  type MotionSample,
  type PositionRange,
} from '../../../physics/motion';
import { MOTION_COLORS, STROBE_INTERVAL, type ObjectId } from './config';

const PALETTE = {
  skyTop: '#08101a',
  skyBottom: '#060b12',
  laneAlt: '#070c14',
  grid: 'rgba(122, 148, 176, 0.11)',
  gridStrong: 'rgba(122, 148, 176, 0.24)',
  muted: 'rgba(150, 170, 192, 0.8)',
  dim: 'rgba(120, 142, 166, 0.6)',
  origin: '#8bbcff',
  destination: '#6ee7a8',
  railTop: '#1d2d40',
  railBottom: '#0f1926',
  bodyText: '#06111a',
};

export interface TrackRange {
  min: number;
  max: number;
}

/**
 * Fit a track view around the requested path extents. The normal view is
 * −50…+50 m (the allowed starting range). When a path reaches close to or
 * beyond that range, the view widens with a margin so the object stays clear
 * of the edges. The origin at x = 0 is always inside the view.
 */
export function fitTrackRange(
  extents: readonly PositionRange[],
  extraPoints: readonly number[] = [],
): TrackRange {
  let min = MOTION_POSITION_MIN;
  let max = MOTION_POSITION_MAX;
  let nearEdge = false;

  const include = (value: number) => {
    if (!Number.isFinite(value)) return;
    min = Math.min(min, value);
    max = Math.max(max, value);
    if (value < MOTION_POSITION_MIN + 7 || value > MOTION_POSITION_MAX - 7) nearEdge = true;
  };

  for (const extent of extents) {
    include(extent.min);
    include(extent.max);
  }
  for (const point of extraPoints) include(point);

  if (max - min < 1e-6) {
    min -= 10;
    max += 10;
  } else if (nearEdge) {
    const pad = (max - min) * 0.07;
    min -= pad;
    max += pad;
  }

  return { min, max };
}

export interface MotionRenderObject {
  id: ObjectId;
  color: string;
  x: number;
  v: number;
  a: number;
  history: readonly MotionSample[];
}

export interface MotionScene {
  objects: readonly MotionRenderObject[];
  range: TrackRange;
  time: number;
  duration: number;
  comparison: boolean;
  showVelocity: boolean;
  showAcceleration: boolean;
  showHistory: boolean;
  destination: number;
}

export interface DiagramObject {
  id: ObjectId;
  label: string;
  color: string;
  params: MotionParams;
}

export interface DiagramScene {
  objects: readonly DiagramObject[];
  duration: number;
  interval: number;
  range: TrackRange;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function signed(value: number, digits = 1): string {
  return signedFixed(value, digits);
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y: number,
  x2: number,
  color: string,
  width: number,
): void {
  const direction = Math.sign(x2 - x1);
  if (direction === 0) return;
  const head = 8;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2 - direction * head * 0.72, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y);
  ctx.lineTo(x2 - direction * head, y - 4.2);
  ctx.lineTo(x2 - direction * head, y + 4.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function tickDigits(step: number): number {
  if (step >= 1) return 0;
  if (step >= 0.1) return 1;
  return 2;
}

function tickValues(range: TrackRange, targetCount = 8): { values: number[]; step: number } {
  const step = niceStep((range.max - range.min) / targetCount);
  const values: number[] = [];
  const first = Math.ceil(range.min / step) * step;
  const guard = 200;
  for (let index = 0; index < guard; index += 1) {
    const value = first + index * step;
    if (value > range.max + step * 1e-6) break;
    values.push(Math.abs(value) < step * 1e-6 ? 0 : value);
  }
  return { values, step };
}

/** Draw the one-dimensional motion stage: scale, origin, track, objects, history and arrows. */
export function drawMotionScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: MotionScene,
): void {
  const { range, comparison } = scene;
  const span = Math.max(range.max - range.min, 1e-6);
  const left = 30;
  const right = 30;
  const plotWidth = Math.max(width - left - right, 40);
  const toX = (metres: number) => left + ((metres - range.min) / span) * plotWidth;

  const rulerY = Math.round(clamp(height * 0.27, 84, 128));
  const trackY = Math.round(height * 0.6);

  ctx.clearRect(0, 0, width, height);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Top labels and direction indicator.
  ctx.save();
  ctx.font = `600 9px ${MONO}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'left';
  ctx.fillText(width < 470 ? 'POSITION x (m)' : 'POSITION x (m) · 1D TRACK', left, 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(150, 170, 192, 0.72)';
  ctx.fillText(width < 470 ? '← −x    +x →' : '← NEGATIVE x    POSITIVE x →', left + plotWidth, 22);
  ctx.restore();

  // Scale ticks and grid lines.
  const { values: ticks, step } = tickValues(range);
  const digits = tickDigits(step);
  ctx.save();
  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';

  for (const value of ticks) {
    const x = toX(value);
    if (x < left - 0.5 || x > left + plotWidth + 0.5) continue;
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, rulerY);
    ctx.lineTo(Math.round(x) + 0.5, height - 22);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.gridStrong;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, rulerY - 4);
    ctx.lineTo(Math.round(x) + 0.5, rulerY + 4);
    ctx.stroke();

    if (Math.abs(value) > step * 1e-6) {
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(value.toFixed(Math.max(digits, 0)), x, rulerY - 7);
    }
  }

  // Ruler baseline.
  ctx.strokeStyle = 'rgba(148, 180, 214, 0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, Math.round(rulerY) + 0.5);
  ctx.lineTo(left + plotWidth, Math.round(rulerY) + 0.5);
  ctx.stroke();
  ctx.restore();

  // Origin marker and label.
  const originX = toX(0);
  ctx.save();
  ctx.strokeStyle = hexAlpha(PALETTE.origin, 0.36);
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.moveTo(Math.round(originX) + 0.5, rulerY - 4);
  ctx.lineTo(Math.round(originX) + 0.5, height - 22);
  ctx.stroke();
  ctx.setLineDash([]);

  const originLabel = '0 · ORIGIN';
  ctx.font = `600 8.5px ${MONO}`;
  const originTextWidth = ctx.measureText(originLabel).width;
  const originPillW = originTextWidth + 14;
  const originPillX = clamp(originX - originPillW / 2, left, left + plotWidth - originPillW);
  roundedRect(ctx, originPillX, rulerY - 30, originPillW, 17, 5);
  ctx.fillStyle = 'rgba(91, 157, 255, 0.13)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(139, 188, 255, 0.36)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#c2d9ff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(originLabel, originPillX + 7, rulerY - 21.2);
  ctx.restore();

  // Destination marker in comparison mode.
  if (comparison) {
    const destX = toX(scene.destination);
    ctx.save();
    ctx.strokeStyle = hexAlpha(PALETTE.destination, 0.38);
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(Math.round(destX) + 0.5, rulerY + 8);
    ctx.lineTo(Math.round(destX) + 0.5, height - 24);
    ctx.stroke();
    ctx.setLineDash([]);

    const destLabel = `DESTINATION ${formatNumber(scene.destination, 1)} m`;
    ctx.font = `600 8.5px ${MONO}`;
    const textWidth = ctx.measureText(destLabel).width;
    const labelX = clamp(destX, left + textWidth / 2 + 2, left + plotWidth - textWidth / 2 - 2);
    ctx.fillStyle = '#9bf0c1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(destLabel, labelX, height - 8);
    ctx.restore();
  }

  // Track / rail.
  ctx.save();
  const rail = ctx.createLinearGradient(0, trackY - 6, 0, trackY + 6);
  rail.addColorStop(0, PALETTE.railTop);
  rail.addColorStop(0.55, '#111e2d');
  rail.addColorStop(1, PALETTE.railBottom);
  roundedRect(ctx, left, trackY - 5, plotWidth, 10, 5);
  ctx.fillStyle = rail;
  ctx.fill();
  ctx.strokeStyle = 'rgba(170, 198, 228, 0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190, 214, 240, 0.3)';
  ctx.beginPath();
  ctx.moveTo(left + 7, trackY - 3);
  ctx.lineTo(left + plotWidth - 7, trackY - 3);
  ctx.stroke();
  ctx.restore();

  // Recorded history dots, one every 0.5 s of simulated time.
  if (scene.showHistory) {
    for (const object of scene.objects) {
      const pinY = comparison
        ? object.id === 'A'
          ? trackY - 8
          : trackY + 8
        : trackY - 8;
      for (const sample of object.history) {
        if (sample.t <= 1e-6) continue;
        const bucket = sample.t / STROBE_INTERVAL;
        if (Math.abs(bucket - Math.round(bucket)) > 0.02) continue;
        const x = toX(sample.x);
        if (x < left - 2 || x > left + plotWidth + 2) continue;
        const progress = scene.duration > 0 ? Math.min(sample.t / scene.duration, 1) : 0;
        ctx.beginPath();
        ctx.arc(x, pinY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = hexAlpha(object.color, 0.2 + progress * 0.42);
        ctx.fill();
      }
    }
  }

  // Objects, their anchors and vectors.
  for (const object of scene.objects) {
    const cx = toX(object.x);
    const bodyW = 52;
    const bodyH = 28;
    const cy = comparison
      ? object.id === 'A'
        ? trackY - 28
        : trackY + 28
      : trackY - 28;

    ctx.save();
    // Anchor stem and point on the rail.
    ctx.strokeStyle = hexAlpha(object.color, 0.4);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, trackY);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, trackY, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = object.color;
    ctx.fill();
    ctx.strokeStyle = '#070c13';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Soft shadow under the object.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + bodyH / 2 + 5, 24, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body.
    const fill = ctx.createLinearGradient(0, cy - bodyH / 2, 0, cy + bodyH / 2);
    fill.addColorStop(0, hexAlpha(object.color, 0.98));
    fill.addColorStop(1, hexAlpha(object.color, 0.58));
    ctx.shadowColor = hexAlpha(object.color, 0.45);
    ctx.shadowBlur = 14;
    roundedRect(ctx, cx - bodyW / 2, cy - bodyH / 2, bodyW, bodyH, 8);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = hexAlpha(object.color, 0.95);
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(cx - bodyW / 2 + 9, cy - bodyH / 2 + 1.5);
    ctx.lineTo(cx + bodyW / 2 - 9, cy - bodyH / 2 + 1.5);
    ctx.stroke();

    ctx.fillStyle = PALETTE.bodyText;
    ctx.font = `700 12px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(object.id, cx, cy + 0.5);
    ctx.restore();

    const vectorBase = comparison
      ? object.id === 'A'
        ? { v: trackY - 74, a: trackY - 104, below: false }
        : { v: trackY + 74, a: trackY + 104, below: true }
      : { v: trackY - 70, a: trackY - 102, below: false };

    if (scene.showVelocity && Math.abs(object.v) >= 0.005) {
      drawVector(
        ctx,
        cx,
        vectorBase.v,
        object.v,
        20,
        MOTION_COLORS.velocity,
        `v ${signed(object.v, 1)} m/s`,
        vectorBase.below,
        left,
        plotWidth,
      );
    }
    if (scene.showAcceleration && Math.abs(object.a) >= 0.005) {
      drawVector(
        ctx,
        cx,
        vectorBase.a,
        object.a,
        10,
        MOTION_COLORS.acceleration,
        `a ${signed(object.a, 1)} m/s²`,
        vectorBase.below,
        left,
        plotWidth,
      );
    }
  }
}

function drawVector(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  value: number,
  max: number,
  color: string,
  label: string,
  below: boolean,
  left: number,
  plotWidth: number,
): void {
  const direction = Math.sign(value);
  if (direction === 0) return;
  const length = 22 + Math.min(Math.abs(value) / max, 1) * 60;
  const start = cx;
  const end = clamp(cx + direction * length, left + 8, left + plotWidth - 8);
  if (Math.abs(end - start) < 6) return;

  drawArrow(ctx, start, y, end, color, 2);

  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `600 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = below ? 'top' : 'bottom';
  ctx.fillText(label, (start + end) / 2, below ? y + 8 : y - 8);
  ctx.restore();
}

/** Draw one lane of the motion diagram. */
function drawDiagramLane(
  ctx: CanvasRenderingContext2D,
  width: number,
  laneTop: number,
  laneHeight: number,
  object: DiagramObject,
  scene: DiagramScene,
  index: number,
  toX: (metres: number) => number,
  left: number,
  plotWidth: number,
): void {
  const { range, duration, interval } = scene;
  const { params } = object;
  const rulerY = Math.round(laneTop + 58);
  const trackY = Math.round(laneTop + laneHeight - 54);

  if (index > 0) {
    ctx.strokeStyle = PALETTE.gridStrong;
    ctx.beginPath();
    ctx.moveTo(0, Math.round(laneTop) + 0.5);
    ctx.lineTo(width, Math.round(laneTop) + 0.5);
    ctx.stroke();
  }
  if (index % 2 === 1) {
    ctx.fillStyle = PALETTE.laneAlt;
    ctx.fillRect(0, laneTop, width, laneHeight);
  }

  // Lane heading.
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = object.color;
  ctx.beginPath();
  ctx.arc(left + 3, laneTop + 16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = `600 10px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.fillText(object.label.toUpperCase(), left + 13, laneTop + 16);

  ctx.font = `500 9px ${MONO}`;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(
    `x₀ ${signedFixed(params.initialPosition, 1)} m · v₀ ${signedFixed(params.initialVelocity, 1)} m/s · a ${signedFixed(params.acceleration, 1)} m/s²`,
    left + 13,
    laneTop + 31,
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(`DOTS EVERY ${formatNumber(interval, 2)} s`, left + plotWidth, laneTop + 16);
  ctx.restore();

  // Scale ticks and ruler.
  const { values: ticks, step } = tickValues(range);
  const digits = tickDigits(step);
  ctx.save();
  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';

  for (const value of ticks) {
    const x = toX(value);
    if (x < left - 0.5 || x > left + plotWidth + 0.5) continue;
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, rulerY);
    ctx.lineTo(Math.round(x) + 0.5, trackY + 10);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.gridStrong;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, rulerY - 3);
    ctx.lineTo(Math.round(x) + 0.5, rulerY + 3);
    ctx.stroke();

    if (Math.abs(value) > step * 1e-6) {
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(value.toFixed(digits), x, rulerY - 6);
    }
  }
  ctx.strokeStyle = 'rgba(148, 180, 214, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, Math.round(rulerY) + 0.5);
  ctx.lineTo(left + plotWidth, Math.round(rulerY) + 0.5);
  ctx.stroke();
  ctx.restore();

  // Origin marker.
  const originX = toX(0);
  ctx.save();
  ctx.strokeStyle = hexAlpha(PALETTE.origin, 0.34);
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.moveTo(Math.round(originX) + 0.5, rulerY - 3);
  ctx.lineTo(Math.round(originX) + 0.5, laneTop + laneHeight - 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = PALETTE.origin;
  ctx.font = `600 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('0', originX, rulerY + 4);
  ctx.restore();

  // Track line.
  ctx.save();
  roundedRect(ctx, left, trackY - 3, plotWidth, 6, 3);
  ctx.fillStyle = '#12202f';
  ctx.fill();
  ctx.strokeStyle = 'rgba(170, 198, 228, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Dot positions at equal time intervals.
  const count = Math.max(1, Math.min(501, Math.floor(duration / interval + 1e-9) + 1));
  const dots: { t: number; x: number; px: number }[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = i * interval;
    const x = positionAt(params, t);
    dots.push({ t, x, px: toX(x) });
  }

  if (dots.every((dot) => Math.abs(dot.px - dots[0].px) < 1e-6)) {
    ctx.save();
    ctx.fillStyle = PALETTE.dim;
    ctx.font = `500 9px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('ALL DOTS OVERLAP · NO DISPLACEMENT', left + plotWidth, trackY - 14);
    ctx.restore();
  }

  const timeDigits = interval < 0.5 ? 2 : interval < 1 ? 2 : 1;
  let lastLabelX = Number.NEGATIVE_INFINITY;
  dots.forEach((dot, dotIndex) => {
    const progress = count > 1 ? dotIndex / (count - 1) : 1;
    ctx.save();
    ctx.beginPath();
    ctx.arc(dot.px, trackY, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = hexAlpha(object.color, 0.42 + progress * 0.58);
    ctx.fill();
    if (dotIndex === 0) {
      ctx.strokeStyle = '#eef5ff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();

    const isLast = dotIndex === dots.length - 1;
    if (dotIndex === 0 || isLast || Math.abs(dot.px - lastLabelX) >= 46) {
      if (isLast && dotIndex !== 0 && Math.abs(dot.px - lastLabelX) < 30) return;
      ctx.save();
      ctx.strokeStyle = hexAlpha(object.color, 0.4);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dot.px, trackY + 6);
      ctx.lineTo(dot.px, trackY + 10);
      ctx.stroke();
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `500 9px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`t=${dot.t.toFixed(timeDigits)}s`, dot.px, trackY + 12);
      ctx.restore();
      lastLabelX = dot.px;
    }
  });
}

/** Draw the motion diagram: equally spaced time dots on one lane per active object. */
export function drawMotionDiagram(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: DiagramScene,
): void {
  const { range } = scene;
  const span = Math.max(range.max - range.min, 1e-6);
  const left = 28;
  const right = 28;
  const plotWidth = Math.max(width - left - right, 40);
  const toX = (metres: number) => left + ((metres - range.min) / span) * plotWidth;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#070c13';
  ctx.fillRect(0, 0, width, height);

  const count = Math.max(scene.objects.length, 1);
  const laneHeight = height / count;
  scene.objects.forEach((object, index) => {
    drawDiagramLane(ctx, width, index * laneHeight, laneHeight, object, scene, index, toX, left, plotWidth);
  });
}
