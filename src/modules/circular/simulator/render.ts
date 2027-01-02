import { MONO, hexAlpha, roundedRect } from '../../../lib/canvas';
import { formatNumber, signedFixed } from '../../../lib/format';
import {
  centripetalAccelerationVector,
  centripetalForceVector,
  radialUnit,
  tangentialAccelerationVector,
  tangentUnit,
  totalAccelerationVector,
  velocityVector,
  type CircularObjectParams,
  type CircularState,
  type Vec2,
} from '../../../physics/circular';
import {
  CIRCULAR_COLORS,
  TRAIL_INTERVAL,
  type CircularViewOptions,
  type ObjectId,
} from './config';
import { DIRECTION_GLYPH, DIRECTION_LABEL } from './labels';
import {
  arrowLength,
  comparisonOrbitRadiusPx,
  createArrowScales,
  singleOrbitRadiusPx,
  type SceneArrowScales,
} from './scales';

const PALETTE = {
  backgroundTop: '#091421',
  backgroundBottom: '#05090f',
  grid: 'rgba(122, 148, 176, 0.09)',
  gridStrong: 'rgba(122, 148, 176, 0.2)',
  muted: 'rgba(154, 174, 196, 0.82)',
  dim: 'rgba(122, 145, 168, 0.64)',
  bodyText: '#06111a',
  white: '#eef5ff',
};

const TAU = Math.PI * 2;

export interface CircularRenderObject {
  id: ObjectId;
  label: string;
  short: string;
  color: string;
  params: CircularObjectParams;
  state: CircularState;
  history: readonly CircularState[];
}

export interface CircularScene {
  objects: readonly CircularRenderObject[];
  time: number;
  duration: number;
  comparison: boolean;
  nonUniform: boolean;
  view: CircularViewOptions;
}

interface PanelLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  rPx: number;
  availR: number;
}

interface ArrowSpec {
  start: Vec2;
  dir: Vec2;
  length: number;
  color: string;
  width: number;
}

interface LabelSpec {
  x: number;
  y: number;
  text: string;
  color: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function toScreenDirection(vector: Vec2): Vec2 {
  const length = Math.hypot(vector.x, vector.y);
  if (length < 1e-12) return { x: 0, y: 0 };
  return { x: vector.x / length, y: -vector.y / length };
}

function scaleVector(vector: Vec2, factor: number): Vec2 {
  return { x: vector.x * factor, y: vector.y * factor };
}

function addVectors(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

function pointOnCircle(cx: number, cy: number, radius: number, angle: number): Vec2 {
  return { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) };
}

function screenPoint(cx: number, cy: number, rPx: number, theta: number): Vec2 {
  return pointOnCircle(cx, cy, rPx, theta);
}

function buildPanels(
  width: number,
  height: number,
  objects: readonly CircularRenderObject[],
  comparison: boolean,
): PanelLayout[] {
  if (!comparison || objects.length < 2) {
    // Single-object view: circle AREA is proportional to the path radius, so
    // every radius from 0.2 m to 20 m stays visible and a larger radius always
    // draws a larger circle. availR is the radius of the 20 m circle.
    const availR = Math.max(1, Math.min(width * 0.36, height * 0.37, width / 2 - 38));
    const cx = width / 2;
    const cy = height * 0.54;
    return [
      {
        x: 0,
        y: 0,
        w: width,
        h: height,
        cx,
        cy,
        availR,
        rPx: singleOrbitRadiusPx(objects[0]?.params.radius ?? 3, availR),
      },
    ];
  }

  const maxRadius = Math.max(...objects.map((object) => object.params.radius), 0.2);
  const sharedRadiusPx = (radius: number, availR: number) =>
    comparisonOrbitRadiusPx(radius, availR, maxRadius);

  // On narrow screens the two circles stack vertically; on wider screens they
  // sit side by side. Both circles share one linear radius scale so their
  // sizes can be compared directly.
  if (width < 560) {
    const panelH = height / 2;
    const availR = Math.min(width * 0.32, panelH * 0.3);
    return [0, 1].map((index) => {
      const panelY = index * panelH;
      return {
        x: 0,
        y: panelY,
        w: width,
        h: panelH,
        cx: width / 2,
        cy: panelY + panelH * 0.55,
        availR,
        rPx: sharedRadiusPx(objects[index]?.params.radius ?? 3, availR),
      };
    });
  }

  const panelW = width / 2;
  const availR = Math.min(panelW * 0.36, height * 0.31);
  return [0, 1].map((index) => ({
    x: index * panelW,
    y: 0,
    w: panelW,
    h: height,
    cx: index * panelW + panelW / 2,
    cy: height * 0.54,
    availR,
    rPx: sharedRadiusPx(objects[index]?.params.radius ?? 3, availR),
  }));
}

function computeScales(panels: readonly PanelLayout[], comparison: boolean): SceneArrowScales {
  // Fixed reference scales (see scales.ts): arrow length is proportional to
  // magnitude in every scene up to the full-scale reference, so a single
  // object's arrows grow and shrink truthfully and A and B stay comparable.
  const availR = panels[0]?.availR ?? 110;
  const maxArrow = comparison ? Math.min(availR * 0.82, 84) : Math.min(availR * 0.82, 112);
  return createArrowScales(maxArrow);
}

interface TagLayout extends LabelSpec {
  bx: number;
  by: number;
  width: number;
  height: number;
}

const TAG_PADDING_X = 6;
const TAG_HEIGHT = 17;
const TAG_MARGIN = 2;

function tagsOverlap(a: TagLayout, b: TagLayout): boolean {
  return (
    a.bx < b.bx + b.width + TAG_MARGIN &&
    a.bx + a.width + TAG_MARGIN > b.bx &&
    a.by < b.by + b.height + TAG_MARGIN &&
    a.by + a.height + TAG_MARGIN > b.by
  );
}

/**
 * Place magnitude tags near their arrows, then nudge later tags away from
 * earlier ones so two labels never sit on top of each other when arrows are
 * short or the panel is narrow.
 */
function layoutTags(
  ctx: CanvasRenderingContext2D,
  labels: readonly LabelSpec[],
  panel: PanelLayout,
): TagLayout[] {
  if (labels.length === 0) return [];
  ctx.save();
  ctx.font = `600 9px ${MONO}`;
  const minX = panel.x + 4;
  const maxX = panel.x + panel.w - 4;
  const minY = panel.y + 4;
  const maxY = panel.y + panel.h - 4;
  const boxes: TagLayout[] = labels.map((label) => {
    const width = Math.ceil(ctx.measureText(label.text).width) + TAG_PADDING_X * 2;
    const right = Math.max(minX, maxX - width);
    const bottom = Math.max(minY, maxY - TAG_HEIGHT);
    return {
      ...label,
      width,
      height: TAG_HEIGHT,
      bx: clamp(label.x - width / 2, minX, right),
      by: clamp(label.y - TAG_HEIGHT / 2, minY, bottom),
    };
  });
  ctx.restore();

  for (let i = 1; i < boxes.length; i += 1) {
    const box = boxes[i];
    for (let pass = 0; pass < 10; pass += 1) {
      let blocker: TagLayout | null = null;
      for (let j = 0; j < i; j += 1) {
        if (tagsOverlap(box, boxes[j])) {
          blocker = boxes[j];
          break;
        }
      }
      if (!blocker) break;

      const right = Math.max(minX, maxX - box.width);
      const bottom = Math.max(minY, maxY - box.height);
      const overlapX =
        Math.min(box.bx + box.width, blocker.bx + blocker.width) -
        Math.max(box.bx, blocker.bx);
      const overlapY =
        Math.min(box.by + box.height, blocker.by + blocker.height) -
        Math.max(box.by, blocker.by);
      const cx = box.bx + box.width / 2;
      const cy = box.by + box.height / 2;
      const bcx = blocker.bx + blocker.width / 2;
      const bcy = blocker.by + blocker.height / 2;
      const axes: ('x' | 'y')[] = overlapY <= overlapX ? ['y', 'x'] : ['x', 'y'];
      let moved = false;

      for (const axis of axes) {
        if (axis === 'y') {
          const distance = overlapY + TAG_MARGIN + 1.5;
          const baseDir = cy >= bcy ? 1 : -1;
          for (const dir of [baseDir, -baseDir]) {
            const next = clamp(box.by + dir * distance, minY, bottom);
            if (Math.abs(next - box.by) > 1 && !tagsOverlap({ ...box, by: next }, blocker)) {
              box.by = next;
              moved = true;
              break;
            }
          }
        } else {
          const distance = overlapX + TAG_MARGIN + 1.5;
          const baseDir = cx >= bcx ? 1 : -1;
          for (const dir of [baseDir, -baseDir]) {
            const next = clamp(box.bx + dir * distance, minX, right);
            if (Math.abs(next - box.bx) > 1 && !tagsOverlap({ ...box, bx: next }, blocker)) {
              box.bx = next;
              moved = true;
              break;
            }
          }
        }
        if (moved) break;
      }

      if (!moved) {
        // Panel edge blocked the full nudge: slide as far as the edge allows
        // and let the next pass continue from there.
        const dirX = cx >= bcx ? 1 : -1;
        const dirY = cy >= bcy ? 1 : -1;
        const nx = clamp(box.bx + dirX * (overlapX + 3), minX, right);
        const ny = clamp(box.by + dirY * (overlapY + 3), minY, bottom);
        if (Math.abs(ny - box.by) >= Math.abs(nx - box.bx)) box.by = ny;
        else box.bx = nx;
        if (Math.abs(nx - box.bx) < 0.5 && Math.abs(ny - box.by) < 0.5) break;
      }
    }
  }
  return boxes;
}

function drawTagBox(ctx: CanvasRenderingContext2D, box: TagLayout): void {
  ctx.save();
  roundedRect(ctx, box.bx, box.by, box.width, box.height, 5);
  ctx.fillStyle = 'rgba(7, 12, 20, 0.93)';
  ctx.fill();
  ctx.strokeStyle = hexAlpha(box.color, 0.46);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.font = `600 9px ${MONO}`;
  ctx.fillStyle = box.color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(box.text, box.bx + TAG_PADDING_X, box.by + box.height / 2 + 0.5);
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  start: Vec2,
  dir: Vec2,
  length: number,
  color: string,
  width: number,
): void {
  if (length < 0.8) return;
  const head = Math.min(8.5, Math.max(4, length * 0.42));
  const end = addVectors(start, scaleVector(dir, length));
  const base = addVectors(end, scaleVector(dir, -head * 0.78));
  const perp = { x: -dir.y, y: dir.x };

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(base.x, base.y);
  ctx.stroke();

  const left = addVectors(base, scaleVector(perp, head * 0.45));
  const right = addVectors(base, scaleVector(perp, -head * 0.45));
  ctx.beginPath();
  ctx.moveTo(end.x, end.y);
  ctx.lineTo(left.x, left.y);
  ctx.lineTo(right.x, right.y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Small chevrons on the orbit that show which way the object travels. */
function drawOrbitChevron(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rPx: number,
  angle: number,
  directionSign: number,
  color: string,
): void {
  const point = pointOnCircle(cx, cy, rPx, angle);
  const tangent = tangentUnit(angle, directionSign === 1 ? 'ccw' : 'cw');
  const dir = toScreenDirection(tangent);
  const perp = { x: -dir.y, y: dir.x };
  const tip = addVectors(point, scaleVector(dir, 2.5));
  const back = addVectors(point, scaleVector(dir, -4.5));
  const left = addVectors(back, scaleVector(perp, 3.4));
  const right = addVectors(back, scaleVector(perp, -3.4));
  ctx.save();
  ctx.fillStyle = hexAlpha(color, 0.62);
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(left.x, left.y);
  ctx.lineTo(right.x, right.y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Angular displacement sweep: positive counterclockwise, negative clockwise. */
function wrappedSweep(theta: number): number {
  let sweep = theta % TAU;
  if (Math.abs(sweep) < 1e-9 && Math.abs(theta) > 1e-6) sweep = Math.sign(theta) * TAU;
  return sweep;
}

function drawAngularIndicator(
  ctx: CanvasRenderingContext2D,
  panel: PanelLayout,
  object: CircularRenderObject,
  theta: number,
  showValueLabel: boolean,
): LabelSpec | null {
  const { cx, cy, rPx } = panel;
  if (rPx < 14) return null;
  const sweep = wrappedSweep(theta);
  const arcR = Math.max(14, rPx * 0.46);

  // Reference ray: angle 0, the +x direction from the centre.
  ctx.save();
  ctx.strokeStyle = 'rgba(180, 205, 235, 0.22)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + rPx + 6, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  if (Math.abs(sweep) > 1e-4) {
    const steps = Math.max(2, Math.ceil(Math.abs(sweep) / 0.07));
    const points: Vec2[] = [];
    for (let i = 0; i <= steps; i += 1) {
      points.push(pointOnCircle(cx, cy, arcR, (sweep * i) / steps));
    }

    // Faint sector fill.
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    points.forEach((point) => ctx.lineTo(point.x, point.y));
    ctx.closePath();
    ctx.fillStyle = hexAlpha(object.color, 0.07);
    ctx.fill();

    // Arc line.
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.strokeStyle = hexAlpha(object.color, 0.72);
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Arrowhead at the end of the sweep.
    const endPoint = points[points.length - 1];
    const arcTangent = tangentUnit(sweep, sweep >= 0 ? 'ccw' : 'cw');
    const dir = toScreenDirection(arcTangent);
    const perp = { x: -dir.y, y: dir.x };
    const base = addVectors(endPoint, scaleVector(dir, -5.5));
    ctx.beginPath();
    ctx.moveTo(endPoint.x, endPoint.y);
    ctx.lineTo(base.x + perp.x * 3.3, base.y + perp.y * 3.3);
    ctx.lineTo(base.x - perp.x * 3.3, base.y - perp.y * 3.3);
    ctx.closePath();
    ctx.fillStyle = hexAlpha(object.color, 0.9);
    ctx.fill();
  }
  ctx.restore();

  if (showValueLabel && rPx >= 26 && Math.abs(sweep) > 0.12) {
    const labelAngle = sweep / 2;
    const labelRadius = arcR + 20;
    const labelPoint = pointOnCircle(cx, cy, labelRadius, labelAngle);
    const compact = panel.w < 330;
    const text = compact
      ? `θ ${signedFixed(theta, 1)} rad`
      : `θ = ${signedFixed(theta, 2)} rad`;
    return { x: labelPoint.x, y: labelPoint.y, text, color: '#c9dcf2' };
  }
  return null;
}

function drawGhostTrails(
  ctx: CanvasRenderingContext2D,
  panel: PanelLayout,
  object: CircularRenderObject,
  scene: CircularScene,
  scales: SceneArrowScales,
): void {
  const { cx, cy, rPx } = panel;
  const marks = object.history.filter((sample, index) => {
    if (index === 0 || sample.t <= 1e-6 || sample.t > scene.time + 1e-6) return false;
    const bucket = sample.t / TRAIL_INTERVAL;
    return Math.abs(bucket - Math.round(bucket)) < 0.025;
  });
  if (marks.length === 0) return;
  const recent = marks.slice(-14);
  const span = Math.max(scene.time, 0.001);

  for (const mark of recent) {
    const progress = clamp(mark.t / span, 0, 1);
    const alpha = 0.08 + progress * 0.28;
    const position = screenPoint(cx, cy, rPx, mark.angularDisplacement);
    ctx.save();
    ctx.beginPath();
    ctx.arc(position.x, position.y, 2.1, 0, Math.PI * 2);
    ctx.fillStyle = hexAlpha(object.color, 0.2 + progress * 0.3);
    ctx.fill();
    ctx.restore();

    if (scene.view.velocity && mark.speed > 1e-6) {
      const v = velocityVector(mark);
      const vDir = toScreenDirection(v);
      const vLen = arrowLength(mark.speed, scales.velocity, scales.maxArrow);
      if (vLen > 1.5) {
        drawArrow(ctx, position, vDir, vLen, hexAlpha(CIRCULAR_COLORS.velocity, alpha + 0.06), 1.2);
      }
    }
    if (scene.view.centripetal) {
      const aC = centripetalAccelerationVector(mark);
      const aDir = toScreenDirection(aC);
      const aLen = arrowLength(mark.centripetalAcceleration, scales.acceleration, scales.maxArrow);
      if (aLen > 1.5) {
        drawArrow(
          ctx,
          position,
          aDir,
          aLen,
          hexAlpha(CIRCULAR_COLORS.centripetal, alpha + 0.04),
          1.1,
        );
      }
    }
  }
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  panel: PanelLayout,
  object: CircularRenderObject,
  scene: CircularScene,
  scales: SceneArrowScales,
): void {
  const { cx, cy, rPx } = panel;
  const { state } = object;
  const theta = state.angularDisplacement;
  const direction = state.direction;
  const glyph = DIRECTION_GLYPH[direction];
  const directionLabel = DIRECTION_LABEL[direction];

  ctx.save();
  ctx.beginPath();
  ctx.rect(panel.x, panel.y, panel.w, panel.h);
  ctx.clip();

  // Top HUD labels.
  ctx.save();
  ctx.font = `600 9px ${MONO}`;
  ctx.textBaseline = 'middle';
  if (scene.comparison) {
    ctx.fillStyle = object.color;
    ctx.beginPath();
    ctx.arc(panel.x + 16, panel.y + 20, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(214, 230, 248, 0.92)';
    ctx.fillText(
      `${object.label.toUpperCase()} · ${directionLabel.toUpperCase()} ${glyph}`,
      panel.x + 25,
      panel.y + 20,
    );
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`r = ${formatNumber(state.radius, 2)} m`, panel.x + panel.w - 14, panel.y + 20);
  } else {
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('CIRCULAR PATH · TOP VIEW', panel.x + 16, panel.y + 21);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(214, 230, 248, 0.92)';
    ctx.fillText(`${directionLabel.toUpperCase()} ${glyph}`, panel.x + panel.w - 16, panel.y + 21);
    ctx.font = `500 8.5px ${MONO}`;
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(
      `r = ${formatNumber(state.radius, 2)} m · m = ${formatNumber(state.mass, 2)} kg`,
      panel.x + panel.w - 16,
      panel.y + 36,
    );
  }
  ctx.restore();

  // Crosshair through the centre.
  ctx.save();
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 6]);
  ctx.beginPath();
  ctx.moveTo(cx - rPx - 18, cy);
  ctx.lineTo(cx + rPx + 18, cy);
  ctx.moveTo(cx, cy - rPx - 18);
  ctx.lineTo(cx, cy + rPx + 18);
  ctx.stroke();
  ctx.restore();

  // Orbit disc, guide rings and degree ticks.
  const disc = ctx.createRadialGradient(cx, cy, Math.max(rPx * 0.1, 1), cx, cy, Math.max(rPx, 2));
  disc.addColorStop(0, hexAlpha(object.color, 0.085));
  disc.addColorStop(0.75, hexAlpha(object.color, 0.035));
  disc.addColorStop(1, hexAlpha(object.color, 0.015));
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(rPx, 1), 0, Math.PI * 2);
  ctx.fillStyle = disc;
  ctx.fill();
  ctx.strokeStyle = hexAlpha(object.color, 0.1);
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = hexAlpha(object.color, 0.62);
  ctx.lineWidth = 1.8;
  ctx.stroke();

  if (rPx > 34) {
    ctx.strokeStyle = 'rgba(122, 148, 176, 0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, rPx * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Degree ticks every 15°, longer every 45°.
  for (let deg = 0; deg < 360; deg += 15) {
    const angle = (deg * Math.PI) / 180;
    const major = deg % 45 === 0;
    const inner = rPx + 6;
    const outer = inner + (major ? 5 : 2.5);
    const from = pointOnCircle(cx, cy, inner, angle);
    const to = pointOnCircle(cx, cy, outer, angle);
    ctx.strokeStyle = major ? 'rgba(148, 180, 214, 0.32)' : 'rgba(148, 180, 214, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }

  // Skip the degree numbers on tiny comparison circles; the ticks, arrows and
  // readouts still show the position, and the numbers would collide with tags.
  if (rPx > 24 && !(scene.comparison && rPx < 44)) {
    ctx.font = `500 7.5px ${MONO}`;
    ctx.fillStyle = 'rgba(150, 170, 192, 0.62)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labelR = rPx + 26;
    ctx.fillText('0°', cx + labelR, cy);
    ctx.fillText('90°', cx, cy - labelR);
    ctx.fillText('180°', cx - labelR, cy);
    ctx.fillText('270°', cx, cy + labelR);
  }
  ctx.restore();

  // Direction chevrons on the orbit.
  drawOrbitChevron(ctx, cx, cy, rPx, Math.PI * 0.3, state.directionSign, object.color);
  drawOrbitChevron(ctx, cx, cy, rPx, Math.PI * 1.3, state.directionSign, object.color);

  // Angular position indicator (its value tag joins the label layout below).
  const thetaTag = drawAngularIndicator(ctx, panel, object, theta, !scene.comparison);

  // Radius line from centre to object.
  const objectPoint = screenPoint(cx, cy, rPx, theta);
  ctx.save();
  ctx.strokeStyle = hexAlpha(object.color, 0.58);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(objectPoint.x, objectPoint.y);
  ctx.stroke();
  ctx.restore();

  // Ghost vectors from earlier times.
  if (scene.view.trail) {
    drawGhostTrails(ctx, panel, object, scene, scales);
  }

  // Vector geometry in screen coordinates.
  const radial = radialUnit(theta);
  const outwardScreen = { x: radial.x, y: -radial.y };
  const inwardScreen = { x: -outwardScreen.x, y: -outwardScreen.y };
  const tangent = tangentUnit(theta, state.directionSign);
  const tangentScreen = { x: tangent.x, y: -tangent.y };

  const arrows: ArrowSpec[] = [];
  const labels: LabelSpec[] = [];
  // Narrow comparison panels (stacked on phones, or tight split panels) drop
  // the units — the readouts, legend and table carry them — and spread the
  // tags a little further apart.
  const compactLabels = scene.comparison && (panel.h < 400 || panel.w < 370);
  const sideStart = compactLabels ? 11 : 10;
  // In comparison mode the acceleration and force tags sit on opposite sides of
  // the radius; keep them far enough apart that the two boxes never touch.
  const sideGap = compactLabels ? 20 : scene.comparison ? 36 : 34;

  // Velocity: tangent to the circle, in the direction of motion.
  if (scene.view.velocity && state.speed > 1e-9 && scales.velocity > 0) {
    const velocity = velocityVector(state);
    const length = arrowLength(state.speed, scales.velocity, scales.maxArrow);
    const dir = toScreenDirection(velocity);
    arrows.push({ start: objectPoint, dir, length, color: CIRCULAR_COLORS.velocity, width: 2.3 });
    const tip = addVectors(objectPoint, scaleVector(dir, length + 9));
    labels.push({
      ...tip,
      text: `v ${formatNumber(state.speed, 2)}${compactLabels ? '' : ' m/s'}`,
      color: CIRCULAR_COLORS.velocity,
    });
  }

  // Tangential acceleration: parallel to velocity when speeding up, opposite
  // when slowing down. Offset slightly inward so it does not cover v.
  if (
    scene.nonUniform &&
    scene.view.tangential &&
    Math.abs(state.tangentialAcceleration) > 1e-9 &&
    scales.acceleration > 0
  ) {
    const aT = tangentialAccelerationVector(state);
    const dir = toScreenDirection(aT);
    const length = arrowLength(
      Math.abs(state.tangentialAcceleration),
      scales.acceleration,
      scales.maxArrow,
    );
    const start = addVectors(objectPoint, scaleVector(inwardScreen, 12));
    arrows.push({ start, dir, length, color: CIRCULAR_COLORS.tangential, width: 2.1 });
    const along = compactLabels ? Math.max(length * 0.62, 24) : length * 0.62;
    const labelPoint = addVectors(addVectors(start, scaleVector(dir, along)), scaleVector(inwardScreen, 12));
    labels.push({
      ...labelPoint,
      text: `a_t ${signedFixed(state.tangentialAcceleration, 2)}${compactLabels ? '' : ' m/s²'}`,
      color: CIRCULAR_COLORS.tangential,
    });
  }

  // Centripetal acceleration: always inward. Offset one side of the radius.
  if (
    scene.view.centripetal &&
    state.centripetalAcceleration > 1e-9 &&
    scales.acceleration > 0
  ) {
    const aC = centripetalAccelerationVector(state);
    const dir = toScreenDirection(aC);
    const length = arrowLength(state.centripetalAcceleration, scales.acceleration, scales.maxArrow);
    const start = addVectors(objectPoint, scaleVector(tangentScreen, sideStart));
    arrows.push({ start, dir, length, color: CIRCULAR_COLORS.centripetal, width: 2.2 });
    const along = compactLabels
      ? Math.max(length * 0.6, 28)
      : scene.comparison
        ? Math.max(length * 0.6, 26)
        : length * 0.6;
    const labelPoint = addVectors(
      addVectors(start, scaleVector(dir, along)),
      scaleVector(tangentScreen, sideGap),
    );
    labels.push({
      ...labelPoint,
      text: `a_c ${formatNumber(state.centripetalAcceleration, 2)}${compactLabels ? '' : ' m/s²'}`,
      color: CIRCULAR_COLORS.centripetal,
    });
  }

  // Net centripetal force: inward, parallel to a_c, offset the other side.
  if (scene.view.force && state.centripetalForce > 1e-9 && scales.force > 0) {
    const forceVector = centripetalForceVector(state);
    const dir = toScreenDirection(forceVector);
    const length = arrowLength(state.centripetalForce, scales.force, scales.maxArrow);
    const start = addVectors(objectPoint, scaleVector(tangentScreen, -sideStart));
    arrows.push({ start, dir, length, color: CIRCULAR_COLORS.force, width: 2.2 });
    const along = compactLabels
      ? Math.max(length * 0.6, 28)
      : scene.comparison
        ? Math.max(length * 0.6, 26)
        : length * 0.6;
    const labelPoint = addVectors(
      addVectors(start, scaleVector(dir, along)),
      scaleVector(tangentScreen, -sideGap),
    );
    labels.push({
      ...labelPoint,
      text: `F_c ${formatNumber(state.centripetalForce, 2)}${compactLabels ? '' : ' N'}`,
      color: CIRCULAR_COLORS.force,
    });
  }

  // Resultant acceleration in non-uniform motion.
  if (
    scene.nonUniform &&
    scene.view.total &&
    state.totalAcceleration > 1e-9 &&
    scales.acceleration > 0
  ) {
    const total = totalAccelerationVector(state);
    const dir = toScreenDirection(total);
    const length = arrowLength(state.totalAcceleration, scales.acceleration, scales.maxArrow);
    arrows.push({ start: objectPoint, dir, length, color: CIRCULAR_COLORS.total, width: 2.4 });
    const labelPoint = addVectors(objectPoint, scaleVector(dir, length + 9));
    labels.push({
      ...labelPoint,
      text: `a ${formatNumber(state.totalAcceleration, 2)}${compactLabels ? '' : ' m/s²'}`,
      color: CIRCULAR_COLORS.total,
    });
  }

  // The angular-displacement tag goes last so it never covers a magnitude
  // tag; the layout pass nudges it aside if the scene is crowded.
  if (thetaTag) labels.push(thetaTag);

  // Ghost trails are drawn before the main arrows and object.
  // (They are already painted above, before vectors.)

  // Draw arrows.
  for (const arrow of arrows) {
    drawArrow(ctx, arrow.start, arrow.dir, arrow.length, arrow.color, arrow.width);
  }

  // Object body.
  const bodyRadius = scene.comparison
    ? Math.min(10.5, Math.max(8.5, rPx * 0.12 + 6))
    : Math.min(12, Math.max(7, rPx * 0.15 + 4));
  ctx.save();
  ctx.shadowColor = hexAlpha(object.color, 0.65);
  ctx.shadowBlur = 16;
  const body = ctx.createRadialGradient(
    objectPoint.x - bodyRadius * 0.35,
    objectPoint.y - bodyRadius * 0.4,
    0.5,
    objectPoint.x,
    objectPoint.y,
    bodyRadius,
  );
  body.addColorStop(0, '#f6fcff');
  body.addColorStop(0.32, object.color);
  body.addColorStop(1, hexAlpha(object.color, 0.6));
  ctx.beginPath();
  ctx.arc(objectPoint.x, objectPoint.y, bodyRadius, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(238, 247, 255, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.bodyText;
  ctx.font = `700 ${scene.comparison ? 9.5 : 11}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(object.short, objectPoint.x, objectPoint.y + 0.5);
  ctx.restore();

  // Centre point, drawn above the inward arrows so it stays visible.
  const centreR = Math.min(7, Math.max(4, rPx * 0.14));
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, centreR, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(7, 12, 20, 0.85)';
  ctx.fill();
  ctx.strokeStyle = hexAlpha(object.color, 0.5);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, centreR * 0.48, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.white;
  ctx.fill();
  ctx.restore();

  if (!scene.comparison && rPx > 34) {
    ctx.save();
    ctx.font = `500 7.5px ${MONO}`;
    ctx.fillStyle = PALETTE.dim;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('CENTER', cx, cy + 11);
    ctx.restore();
  }

  // Magnitude labels last so they sit above every arrow and the object.
  const tagBoxes = layoutTags(ctx, labels, panel);
  for (const box of tagBoxes) {
    drawTagBox(ctx, box);
  }

  // Short hint when the object has stopped in non-uniform motion.
  if (state.stopped && scene.nonUniform && !scene.comparison) {
    const hint = 'Speed reached zero · object at rest';
    ctx.save();
    ctx.font = `500 8px ${MONO}`;
    const width = ctx.measureText(hint).width + 16;
    roundedRect(ctx, cx - width / 2, panel.y + panel.h - 30, width, 20, 6);
    ctx.fillStyle = 'rgba(7, 12, 20, 0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 180, 95, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f7cb91';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint, cx, panel.y + panel.h - 19.5);
    ctx.restore();
  }

  ctx.restore();
}

/** Draw the complete circular motion scene (one orbit or two comparison orbits). */
export function drawCircularScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: CircularScene,
): void {
  ctx.clearRect(0, 0, width, height);
  const background = ctx.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, PALETTE.backgroundTop);
  background.addColorStop(1, PALETTE.backgroundBottom);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  // A faint scientific grid.
  ctx.save();
  ctx.strokeStyle = 'rgba(122, 148, 176, 0.035)';
  ctx.lineWidth = 1;
  for (let x = 24; x < width; x += 36) {
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, height);
    ctx.stroke();
  }
  for (let y = 24; y < height; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(width, Math.round(y) + 0.5);
    ctx.stroke();
  }
  ctx.restore();

  const panels = buildPanels(width, height, scene.objects, scene.comparison);
  const scales = computeScales(panels, scene.comparison);

  scene.objects.forEach((object, index) => {
    const panel = panels[index];
    if (panel) drawPanel(ctx, panel, object, scene, scales);
  });

  // Divider between comparison panels.
  if (scene.comparison && panels.length > 1) {
    const second = panels[1];
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 180, 214, 0.16)';
    ctx.lineWidth = 1;
    if (second.y > 0) {
      ctx.beginPath();
      ctx.moveTo(18, Math.round(second.y) + 0.5);
      ctx.lineTo(width - 18, Math.round(second.y) + 0.5);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(Math.round(second.x) + 0.5, 48);
      ctx.lineTo(Math.round(second.x) + 0.5, height - 18);
      ctx.stroke();
    }
    ctx.restore();
  }
}
