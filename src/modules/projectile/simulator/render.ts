import { MONO, hexAlpha, niceStep, roundedRect } from '../../../lib/canvas';
import type { ProjectileState, Trajectory, TrajectorySummary } from '../../../physics/projectile';
import {
  VECTOR_COLORS,
  angleText,
  type LaunchConfig,
  type LaunchId,
  type ViewOptions,
} from './config';

const PALETTE = {
  sky: '#070c13',
  plot: '#0a1119',
  grid: 'rgba(122, 148, 176, 0.12)',
  gridStrong: 'rgba(122, 148, 176, 0.26)',
  ground: '#22344a',
  groundFill: '#0b131c',
  muted: 'rgba(150, 170, 192, 0.82)',
  dim: 'rgba(120, 142, 166, 0.62)',
};

/** Simulated seconds between strobe dots on the travelled path. */
const TRAIL_STEP = 0.25;

export interface RenderLaunch {
  id: LaunchId;
  color: string;
  config: LaunchConfig;
  trajectory: Trajectory;
  summary: TrajectorySummary;
  state: ProjectileState;
  reference: Trajectory | null;
}

export interface ProjectileScene {
  launches: RenderLaunch[];
  time: number;
  comparison: boolean;
  view: ViewOptions;
}

interface Layout {
  width: number;
  height: number;
  plotLeft: number;
  plotRight: number;
  plotTop: number;
  groundY: number;
  originX: number;
  pxPerM: number;
  step: number;
  digits: number;
  visibleX: number;
  visibleY: number;
  toX: (metres: number) => number;
  toY: (metres: number) => number;
}

function finite(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

function layoutFor(width: number, height: number, launches: readonly RenderLaunch[]): Layout {
  const narrow = width < 560;
  const left = narrow ? 42 : 56;
  const right = narrow ? 14 : 22;
  const top = 26;
  const bottom = 46;
  const plotLeft = left;
  const plotRight = Math.max(width - right, plotLeft + 40);
  const plotTop = top;
  const groundY = Math.max(height - bottom, plotTop + 40);
  const originX = plotLeft + (narrow ? 12 : 18);

  let maxRange = 0;
  let maxApex = 0;
  for (const launch of launches) {
    maxRange = Math.max(
      maxRange,
      finite(launch.summary.range),
      finite(launch.reference?.summary.range ?? 0),
    );
    maxApex = Math.max(
      maxApex,
      finite(launch.summary.maxHeight),
      finite(launch.reference?.summary.maxHeight ?? 0),
      launch.config.height,
    );
  }

  // One scale for both axes, so the drawn path and the velocity vectors keep
  // their true geometry. The world is fitted to the longest active path.
  const spanX = Math.max(maxRange, maxApex * 0.4, 5);
  const spanY = Math.max(maxApex * 1.14, 4);
  const availW = Math.max(plotRight - originX - 12, 30);
  const availH = Math.max(groundY - plotTop - 6, 30);
  const pxPerM = Math.min(availW / spanX, availH / spanY);
  const visibleX = (plotRight - originX) / pxPerM;
  const visibleY = (groundY - plotTop) / pxPerM;
  const step = niceStep(Math.max(visibleX, visibleY) / 9);
  const digits = step < 0.1 ? 2 : step < 1 ? 1 : 0;

  return {
    width,
    height,
    plotLeft,
    plotRight,
    plotTop,
    groundY,
    originX,
    pxPerM,
    step,
    digits,
    visibleX,
    visibleY,
    toX: (metres: number) => originX + metres * pxPerM,
    toY: (metres: number) => groundY - metres * pxPerM,
  };
}

export function drawProjectileScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: ProjectileScene,
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, width, height);
  const { launches, time, comparison, view } = scene;
  if (launches.length === 0) return;

  const layout = layoutFor(width, height, launches);
  const placed: TagRect[] = [];
  // Ground first so the x-axis tick labels and title drawn by drawPlot stay
  // visible on the strip below the ground line.
  drawGround(ctx, layout);
  drawPlot(ctx, layout, view);

  if (comparison) drawOrigins(ctx, layout, launches);
  else drawLauncher(ctx, layout, launches[0], placed);

  for (const launch of launches) {
    if (launch.reference) drawReference(ctx, layout, launch.reference, launch.color);
  }
  for (const launch of launches) drawFullPath(ctx, layout, launch);
  for (const launch of launches) {
    if (view.trail) drawTraveled(ctx, layout, launch, time);
  }
  if (view.apex) {
    for (const launch of launches) drawApex(ctx, layout, launch, placed);
  }
  drawLandings(ctx, layout, launches, placed);

  const maxSpeed = Math.max(...launches.map((launch) => launch.config.speed), 1);
  const maxGravity = Math.max(...launches.map((launch) => launch.config.gravity), 1);
  const pxPerVelocity = 62 / maxSpeed;
  const pxPerAccel = 36 / maxGravity;
  for (const launch of launches) {
    // Once a projectile has landed its motion is over, so the moving vectors
    // disappear and the landing labels stay clean.
    // A zero-flight launch (0°, ground level) still shows its launch vectors.
    if (!launch.state.landed || launch.summary.flightTime <= 0) {
      drawVectors(ctx, layout, launch, view, pxPerVelocity, pxPerAccel, placed);
    }
  }
  for (const launch of launches) drawProjectile(ctx, layout, launch, comparison);
}

function drawPlot(ctx: CanvasRenderingContext2D, layout: Layout, view: ViewOptions): void {
  const {
    plotLeft,
    plotRight,
    plotTop,
    groundY,
    originX,
    toX,
    toY,
    visibleX,
    visibleY,
    step,
    digits,
  } = layout;

  ctx.fillStyle = PALETTE.plot;
  ctx.fillRect(plotLeft, plotTop, plotRight - plotLeft, groundY - plotTop);

  if (view.grid) {
    ctx.save();
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let value = step; value <= visibleX + 1e-9; value += step) {
      const x = Math.round(toX(value)) + 0.5;
      if (x < plotRight - 1) {
        ctx.moveTo(x, plotTop);
        ctx.lineTo(x, groundY);
      }
    }
    for (let value = step; value <= visibleY + 1e-9; value += step) {
      const y = Math.round(toY(value)) + 0.5;
      if (y > plotTop + 1) {
        ctx.moveTo(plotLeft, y);
        ctx.lineTo(plotRight, y);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  // Vertical axis at x = 0.
  ctx.strokeStyle = PALETTE.gridStrong;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.round(originX) + 0.5, plotTop);
  ctx.lineTo(Math.round(originX) + 0.5, groundY);
  ctx.stroke();

  // Y tick labels.
  ctx.font = `500 10px ${MONO}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const maxYLabel = Math.floor(visibleY / step + 1e-9) * step;
  for (let value = step; value <= maxYLabel + 1e-9; value += step) {
    const y = toY(value);
    if (y < plotTop + 7) continue;
    ctx.fillText(value.toFixed(digits), originX - 7, y);
  }

  // Axis titles.
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `600 9.5px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('y / m', plotLeft, plotTop - 9);

  // X tick labels.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 10px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const maxXLabel = Math.floor(visibleX / step + 1e-9) * step;
  for (let value = 0; value <= maxXLabel + 1e-9; value += step) {
    const x = toX(value);
    if (value > 0 && x > plotRight - 8) continue;
    ctx.fillText(value.toFixed(digits), x, groundY + 11);
  }
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `600 9.5px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('x / m', plotRight, layout.height - 7);
  ctx.restore();
}

function drawGround(ctx: CanvasRenderingContext2D, layout: Layout): void {
  const { plotLeft, plotRight, groundY, height } = layout;
  ctx.save();
  ctx.fillStyle = PALETTE.groundFill;
  ctx.fillRect(plotLeft, groundY, plotRight - plotLeft, height - groundY);
  ctx.strokeStyle = PALETTE.ground;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(plotLeft, Math.round(groundY) + 0.5);
  ctx.lineTo(plotRight, Math.round(groundY) + 0.5);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(80, 108, 136, 0.34)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = plotLeft + 4; x < plotRight; x += 14) {
    ctx.moveTo(x, groundY + 7);
    ctx.lineTo(x + 6, groundY + 2);
  }
  ctx.stroke();
  ctx.restore();
}

interface TagRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const TAG_HEIGHT = 14;
const TAG_GAP = 3;
/** Candidate offsets tried in order when a label would overlap an earlier one. */
const TAG_OFFSETS: readonly [number, number][] = [
  [0, 0],
  [0, -18],
  [44, 0],
  [0, -36],
  [44, -18],
  [88, 0],
  [0, 18],
  [44, -36],
  [0, -54],
  [88, -18],
  [-44, 0],
  [0, 36],
  [0, -72],
  [-44, -18],
  [0, 72],
];

/**
 * Small text label on a translucent pill, clamped inside the plot area and
 * nudged aside when it would overlap a label that is already placed.
 */
function drawTag(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  text: string,
  x: number,
  y: number,
  color: string,
  align: 'left' | 'center' | 'right' = 'left',
  anchor: 'middle' | 'top' | 'bottom' = 'middle',
  placed: TagRect[] = [],
): void {
  ctx.save();
  ctx.font = `600 9.5px ${MONO}`;
  const textWidth = ctx.measureText(text).width;
  const boxHeight = TAG_HEIGHT;
  const boxWidth = textWidth + 8;
  const rawLeft = align === 'left' ? x - 4 : align === 'right' ? x - textWidth - 4 : x - boxWidth / 2;
  const rawTop = anchor === 'middle' ? y - boxHeight / 2 : anchor === 'top' ? y : y - boxHeight - 2;
  const minLeft = layout.plotLeft + 4;
  const maxLeft = Math.max(layout.plotRight - boxWidth - 4, minLeft);
  const minTop = layout.plotTop + 4;
  const maxTop = Math.max(layout.groundY - boxHeight - 4, minTop);
  const baseLeft = Math.min(Math.max(rawLeft, minLeft), maxLeft);
  const baseTop = Math.min(Math.max(rawTop, minTop), maxTop);
  const fits = (left: number, top: number): boolean =>
    !placed.some(
      (rect) =>
        left < rect.left + rect.width + TAG_GAP &&
        left + boxWidth + TAG_GAP > rect.left &&
        top < rect.top + rect.height + TAG_GAP &&
        top + boxHeight + TAG_GAP > rect.top,
    );

  let left = baseLeft;
  let top = baseTop;
  if (!fits(baseLeft, baseTop)) {
    for (let i = 1; i < TAG_OFFSETS.length; i += 1) {
      const [dx, dy] = TAG_OFFSETS[i];
      const candidateLeft = Math.min(Math.max(baseLeft + dx, minLeft), maxLeft);
      const candidateTop = Math.min(Math.max(baseTop + dy, minTop), maxTop);
      if (fits(candidateLeft, candidateTop)) {
        left = candidateLeft;
        top = candidateTop;
        break;
      }
    }
  }
  placed.push({ left, top, width: boxWidth, height: boxHeight });

  roundedRect(ctx, left, top, boxWidth, boxHeight, 4);
  ctx.fillStyle = 'rgba(7, 12, 19, 0.84)';
  ctx.fill();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + 4, top + boxHeight / 2 + 0.5);
  ctx.restore();
}

function drawLauncher(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  launch: RenderLaunch,
  placed: TagRect[],
): void {
  const x = layout.originX;
  const groundY = layout.groundY;
  const pivotY = layout.toY(launch.config.height);
  const theta = (launch.config.angle * Math.PI) / 180;
  const color = launch.color;
  const barrel = layout.width < 560 ? 22 : 28;

  ctx.save();

  // Base plate and, for an elevated launch, a support post.
  roundedRect(ctx, x - 14, groundY - 6, 26, 7, 2);
  ctx.fillStyle = '#1b2c40';
  ctx.fill();
  ctx.strokeStyle = hexAlpha(color, 0.55);
  ctx.lineWidth = 1;
  ctx.stroke();
  if (launch.config.height > 0.01) {
    const postTop = Math.min(pivotY, groundY - 6);
    ctx.fillStyle = '#152538';
    ctx.fillRect(x - 3, postTop, 6, groundY - 6 - postTop);
    ctx.strokeStyle = hexAlpha(color, 0.35);
    ctx.strokeRect(x - 3, postTop, 6, groundY - 6 - postTop);
  }

  // Barrel pointing along the launch angle.
  const dx = Math.cos(theta);
  const dy = -Math.sin(theta);
  const endX = x + dx * barrel;
  const endY = pivotY + dy * barrel;
  ctx.lineCap = 'round';
  ctx.strokeStyle = hexAlpha(color, 0.22);
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + dx * 4, pivotY + dy * 4);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  ctx.strokeStyle = '#2a3e55';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, pivotY);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  ctx.strokeStyle = hexAlpha(color, 0.85);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + dx * barrel * 0.48, pivotY + dy * barrel * 0.48);
  ctx.lineTo(endX - dx * 4, endY - dy * 4);
  ctx.stroke();

  // Pivot hub.
  ctx.beginPath();
  ctx.arc(x, pivotY, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#0c1725';
  ctx.fill();
  ctx.strokeStyle = hexAlpha(color, 0.95);
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Launch angle arc and label.
  const radius = Math.min(Math.max(barrel + 8, 30), 38);
  const label = `θ = ${angleText(launch.config.angle)}°`;
  ctx.strokeStyle = hexAlpha(color, 0.3);
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(x, pivotY);
  ctx.lineTo(x + radius + 6, pivotY);
  ctx.stroke();
  ctx.setLineDash([]);

  if (launch.config.angle > 0.01) {
    ctx.strokeStyle = hexAlpha(color, 0.65);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, pivotY, radius, -theta, 0);
    ctx.stroke();
    const mid = theta / 2;
    drawTag(
      ctx,
      layout,
      label,
      x + Math.cos(mid) * (radius + 14),
      pivotY - Math.sin(mid) * (radius + 14),
      color,
      'left',
      'middle',
      placed,
    );
  } else {
    drawTag(ctx, layout, label, x + radius + 9, pivotY - 8, color, 'left', 'bottom', placed);
  }

  ctx.restore();
}

function drawOrigins(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  launches: readonly RenderLaunch[],
): void {
  const x = layout.originX;
  launches.forEach((launch, index) => {
    const y = layout.toY(launch.config.height);
    ctx.save();
    if (launch.config.height > 0.01) {
      ctx.strokeStyle = hexAlpha(launch.color, 0.4);
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, layout.groundY);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    roundedRect(ctx, x - 13, layout.groundY - 5, 24, 6, 2);
    ctx.fillStyle = '#1b2c40';
    ctx.fill();
    ctx.strokeStyle = hexAlpha(launch.color, 0.6);
    ctx.lineWidth = 1;
    ctx.stroke();

    const radius = 5 + index * 3;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(9, 16, 26, 0.72)';
    ctx.fill();
    ctx.strokeStyle = launch.color;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  });
}

function drawReference(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  reference: Trajectory,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = hexAlpha(color, 0.42);
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  reference.points.forEach((point, index) => {
    const x = layout.toX(point.x);
    const y = layout.toY(point.y);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
}

function drawFullPath(ctx: CanvasRenderingContext2D, layout: Layout, launch: RenderLaunch): void {
  ctx.save();
  ctx.strokeStyle = hexAlpha(launch.color, 0.26);
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  launch.trajectory.points.forEach((point, index) => {
    const x = layout.toX(point.x);
    const y = layout.toY(point.y);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
}

function drawTraveled(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  launch: RenderLaunch,
  time: number,
): void {
  const { trajectory, state, color } = launch;
  const upto = Math.min(time, trajectory.summary.flightTime);

  if (upto > 0.001) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    let started = false;
    for (const point of trajectory.points) {
      if (point.time > upto + 1e-9) break;
      const x = layout.toX(point.x);
      const y = layout.toY(point.y);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    const currentX = layout.toX(state.x);
    const currentY = layout.toY(state.y);
    if (started) ctx.lineTo(currentX, currentY);
    else ctx.moveTo(currentX, currentY);
    ctx.stroke();
    ctx.restore();
  }

  // Strobe dots every 0.25 s: even spacing in x, changing spacing in y.
  const count = Math.floor((upto + 1e-6) / TRAIL_STEP);
  if (count > 0) {
    ctx.save();
    for (let k = 1; k <= count; k += 1) {
      const point = trajectory.at(k * TRAIL_STEP);
      const x = layout.toX(point.x);
      const y = layout.toY(point.y);
      const major = k % 4 === 0;
      ctx.beginPath();
      ctx.arc(x, y, major ? 2.6 : 1.8, 0, Math.PI * 2);
      ctx.fillStyle = hexAlpha(color, major ? 0.85 : 0.5);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawApex(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  launch: RenderLaunch,
  placed: TagRect[],
): void {
  const { summary, color } = launch;
  const x = layout.toX(summary.apexX);
  const y = layout.toY(summary.maxHeight);

  ctx.save();
  ctx.strokeStyle = hexAlpha(color, 0.26);
  ctx.setLineDash([2, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(layout.originX, y);
  ctx.lineTo(x, y);
  ctx.moveTo(x, y);
  ctx.lineTo(x, layout.groundY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = color;
  ctx.strokeStyle = '#070c13';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y - 5);
  ctx.lineTo(x + 5, y);
  ctx.lineTo(x, y + 5);
  ctx.lineTo(x - 5, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const text = `max ${summary.maxHeight.toFixed(2)} m`;
  const placeRight = x < layout.plotRight - 104;
  drawTag(ctx, layout, text, placeRight ? x + 8 : x - 8, y - 9, color, placeRight ? 'left' : 'right', 'bottom', placed);
}

function drawLandings(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  launches: readonly RenderLaunch[],
  placed: TagRect[],
): void {
  const rows: { x: number; row: number }[] = [];
  for (const launch of launches) {
    const x = layout.toX(Math.min(Math.max(launch.summary.range, 0), layout.visibleX));
    const groundY = layout.groundY;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, groundY, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#070c13';
    ctx.fill();
    ctx.strokeStyle = launch.color;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, groundY, 1.6, 0, Math.PI * 2);
    ctx.fillStyle = launch.color;
    ctx.fill();
    ctx.restore();

    const text = `R = ${launch.summary.range.toFixed(2)} m`;
    let row = 0;
    while (rows.some((item) => item.row === row && Math.abs(item.x - x) < 98)) row += 1;
    rows.push({ x, row });
    drawTag(ctx, layout, text, x, groundY - 27 - row * 18, launch.color, 'center', 'middle', placed);
  }
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth: number,
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  if (length < 0.5) return;
  const ux = dx / length;
  const uy = dy / length;
  const head = Math.min(8, length * 0.5);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - ux * head * 0.75, y2 - uy * head * 0.75);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * head - uy * head * 0.45, y2 - uy * head + ux * head * 0.45);
  ctx.lineTo(x2 - ux * head + uy * head * 0.45, y2 - uy * head - ux * head * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVectors(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  launch: RenderLaunch,
  view: ViewOptions,
  pxPerVelocity: number,
  pxPerAccel: number,
  placed: TagRect[],
): void {
  const { state, config } = launch;
  const cx = layout.toX(state.x);
  const cy = layout.toY(state.y);

  const showVx = view.vx && Math.abs(state.vx) > 0.02;
  const showVy = view.vy && Math.abs(state.vy) > 0.02;
  const showV = view.resultant && state.speed > 0.02;
  const vxLength = Math.max(state.vx * pxPerVelocity, 6);
  const vyDirection = state.vy >= 0 ? -1 : 1;
  const vyLength = Math.max(Math.abs(state.vy) * pxPerVelocity, 6);
  const vEndX = cx + state.vx * pxPerVelocity;
  const vEndY = cy - state.vy * pxPerVelocity;
  const gx = cx + 16;
  const gLength = Math.max(config.gravity * pxPerAccel, 8);

  // Arrows are clipped to the plot; every arrow is drawn before any label so
  // that a label pill always stays readable on top of the arrows.
  ctx.save();
  ctx.beginPath();
  ctx.rect(layout.plotLeft, layout.plotTop, layout.plotRight - layout.plotLeft, layout.groundY - layout.plotTop);
  ctx.clip();

  // Horizontal velocity component.
  if (showVx) drawArrow(ctx, cx, cy, cx + vxLength, cy, VECTOR_COLORS.vx, 2);
  // Vertical velocity component.
  if (showVy) drawArrow(ctx, cx, cy, cx, cy + vyDirection * vyLength, VECTOR_COLORS.vy, 2);
  // Resultant velocity, drawn with the same scale as its components so the
  // arrow is the true vector sum of vx and vy.
  if (showV) drawArrow(ctx, cx, cy, vEndX, vEndY, VECTOR_COLORS.velocity, 2);
  // Gravity vector beside the projectile, scaled by g.
  if (view.gravity) drawArrow(ctx, gx, cy, gx, cy + gLength, VECTOR_COLORS.gravity, 2);
  ctx.restore();

  // Narrow canvases get short vector labels so the corner near the landing
  // point stays readable; wider canvases show the numeric magnitudes too.
  const compact = layout.width < 420;

  if (showVx) {
    drawTag(
      ctx,
      layout,
      compact ? 'vx' : `vx ${Math.abs(state.vx).toFixed(1)}`,
      cx + vxLength / 2,
      cy - 7,
      VECTOR_COLORS.vx,
      'center',
      'bottom',
      placed,
    );
  }
  if (showVy) {
    drawTag(
      ctx,
      layout,
      compact ? 'vy' : `vy ${Math.abs(state.vy).toFixed(1)}`,
      cx + 8,
      cy + (vyDirection * vyLength) / 2,
      VECTOR_COLORS.vy,
      'left',
      'middle',
      placed,
    );
  }
  if (showV) {
    drawTag(
      ctx,
      layout,
      compact ? 'v' : `v ${state.speed.toFixed(1)}`,
      vEndX + 8,
      vEndY - 5,
      VECTOR_COLORS.velocity,
      'left',
      'bottom',
      placed,
    );
  }
  if (view.gravity) {
    drawTag(
      ctx,
      layout,
      compact ? 'g' : `g ${config.gravity.toFixed(2)}`,
      gx + 6,
      cy + gLength + 3,
      VECTOR_COLORS.gravity,
      'left',
      'top',
      placed,
    );
  }
}

function drawProjectile(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  launch: RenderLaunch,
  comparison: boolean,
): void {
  const { state, color } = launch;
  const x = layout.toX(state.x);
  const y = layout.toY(state.y);

  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 20);
  glow.addColorStop(0, hexAlpha(color, 0.34));
  glow.addColorStop(1, hexAlpha(color, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createRadialGradient(x - 2.4, y - 2.8, 0.5, x, y, 8);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.32, hexAlpha(color, 1));
  body.addColorStop(1, color);
  ctx.beginPath();
  ctx.arc(x, y, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = 'rgba(5, 9, 15, 0.9)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (comparison) {
    ctx.fillStyle = '#06101a';
    ctx.font = `700 8px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(launch.id, x, y + 0.5);
  }
  ctx.restore();
}
