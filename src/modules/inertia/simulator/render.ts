import { MONO, hexAlpha, niceStep, roundedRect } from '../../../lib/canvas';
import type { MotionState } from '../../../physics/inertia';

const PALETTE = {
  sky: '#070c13',
  lane: '#0a1119',
  laneAlt: '#080e16',
  grid: 'rgba(122, 148, 176, 0.13)',
  gridStrong: 'rgba(122, 148, 176, 0.28)',
  track: '#22344a',
  trackFill: '#0b131c',
  muted: 'rgba(150, 170, 192, 0.8)',
  dim: 'rgba(120, 142, 166, 0.55)',
  applied: '#f2b45f',
  friction: '#ff7d7d',
  net: '#6ee7a8',
  velocity: '#3fe0cf',
};

export interface RenderCart {
  id: 'A' | 'B';
  color: string;
  mass: number;
  position: number;
  velocity: number;
  acceleration: number;
  appliedForce: number;
  frictionForce: number;
  netForce: number;
  motion: MotionState;
  trail: readonly { t: number; x: number }[];
}

export interface InertiaScene {
  carts: RenderCart[];
}

const MOTION_LABEL: Record<MotionState, string> = {
  'at-rest': 'AT REST',
  'constant-velocity': 'CONSTANT VELOCITY',
  accelerating: 'ACCELERATING',
  decelerating: 'DECELERATING',
};

const MOTION_COLOR: Record<MotionState, string> = {
  'at-rest': PALETTE.dim,
  'constant-velocity': PALETTE.velocity,
  accelerating: PALETTE.net,
  decelerating: PALETTE.applied,
};

export function drawInertiaScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: InertiaScene,
): void {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, width, height);

  const count = Math.max(scene.carts.length, 1);
  const top = 8;
  const bottom = 8;
  const gap = count > 1 ? 8 : 0;
  const laneHeight = (height - top - bottom - gap * (count - 1)) / count;
  const viewWidth = Math.max(14, Math.min(30, width / 32));
  const average =
    scene.carts.reduce((sum, cart) => sum + cart.position, 0) / Math.max(scene.carts.length, 1);
  const camera =
    count > 1 ? average - viewWidth / 2 : scene.carts[0].position - viewWidth * 0.42;

  scene.carts.forEach((cart, index) => {
    drawLane(
      ctx,
      width,
      top + index * (laneHeight + gap),
      laneHeight,
      cart,
      camera,
      viewWidth,
      index,
    );
  });
}

function drawLane(
  ctx: CanvasRenderingContext2D,
  width: number,
  laneTop: number,
  laneHeight: number,
  cart: RenderCart,
  camera: number,
  viewWidth: number,
  index: number,
): void {
  const left = 22;
  const right = 22;
  const plotWidth = Math.max(width - left - right, 40);
  const rulerY = laneTop + 76;
  const trackY = laneTop + laneHeight - 46;
  const pixelsPerMetre = plotWidth / viewWidth;
  const toX = (metres: number) => left + (metres - camera) * pixelsPerMetre;
  const cartX = toX(cart.position);

  // Lane background.
  ctx.fillStyle = index % 2 === 0 ? PALETTE.lane : PALETTE.laneAlt;
  ctx.fillRect(0, laneTop, width, laneHeight);
  ctx.strokeStyle = PALETTE.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, Math.round(laneTop + laneHeight) + 0.5);
  ctx.lineTo(width, Math.round(laneTop + laneHeight) + 0.5);
  ctx.stroke();

  drawLaneHeader(ctx, left, laneTop, width - right, cart);
  drawRuler(ctx, left, plotWidth, rulerY, camera, viewWidth, toX);
  drawTrack(ctx, left, plotWidth, trackY, laneTop + laneHeight);
  drawStartLine(ctx, left, plotWidth, rulerY, trackY, toX(0));
  drawDistanceTrail(ctx, left, trackY, toX(0), cartX, cart.color);
  drawStrobePins(ctx, left, plotWidth, trackY, cart.trail, toX, cart.color);
  drawCart(ctx, cartX, trackY, cart);
  drawVectors(ctx, cartX, trackY, cart);
}

function drawLaneHeader(
  ctx: CanvasRenderingContext2D,
  left: number,
  laneTop: number,
  right: number,
  cart: RenderCart,
): void {
  ctx.save();
  ctx.textBaseline = 'middle';

  // Cart label.
  ctx.fillStyle = cart.color;
  ctx.beginPath();
  ctx.arc(left + 3, laneTop + 16, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `600 10px ${MONO}`;
  ctx.fillStyle = cart.color;
  ctx.textAlign = 'left';
  ctx.fillText(`CART ${cart.id}`, left + 12, laneTop + 16);

  const labelWidth = ctx.measureText(`CART ${cart.id}`).width;
  ctx.font = `500 9px ${MONO}`;
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(`· ${cart.mass.toFixed(1)} kg`, left + 18 + labelWidth, laneTop + 16);

  // Motion state.
  const motionColor = MOTION_COLOR[cart.motion];
  ctx.font = `600 9px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = motionColor;
  ctx.fillText(MOTION_LABEL[cart.motion], right, laneTop + 16);

  // Net force pill.
  const net = cart.netForce;
  // hexAlpha expects a hex colour, so the neutral state uses its own hex value.
  const netColor =
    Math.abs(net) < 0.05 ? '#7c92aa' : net > 0 ? PALETTE.net : PALETTE.friction;
  const netText = `ΣF ${net > 0.05 ? '+' : ''}${net.toFixed(1)} N`;
  ctx.font = `600 9px ${MONO}`;
  const textWidth = ctx.measureText(netText).width;
  const pillWidth = textWidth + 30;
  const pillHeight = 20;
  const pillY = laneTop + 28;
  roundedRect(ctx, left, pillY, pillWidth, pillHeight, 5);
  ctx.fillStyle = hexAlpha(netColor, 0.1);
  ctx.fill();
  ctx.strokeStyle = hexAlpha(netColor, 0.32);
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = netColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(netText, left + 8, pillY + pillHeight / 2 + 0.5);

  if (Math.abs(net) >= 0.05) {
    const y = pillY + pillHeight / 2;
    if (net > 0) {
      drawArrow(ctx, left + pillWidth - 18, y, left + pillWidth - 6, netColor, 1.5);
    } else {
      drawArrow(ctx, left + pillWidth - 6, y, left + pillWidth - 18, netColor, 1.5);
    }
  }

  ctx.restore();
}

function drawRuler(
  ctx: CanvasRenderingContext2D,
  left: number,
  plotWidth: number,
  rulerY: number,
  camera: number,
  viewWidth: number,
  toX: (metres: number) => number,
): void {
  const step = niceStep(viewWidth / 6);
  const digits = step < 1 ? 1 : 0;
  const start = Math.floor(camera / step) * step;
  const end = camera + viewWidth;

  ctx.save();
  ctx.strokeStyle = PALETTE.gridStrong;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, Math.round(rulerY) + 0.5);
  ctx.lineTo(left + plotWidth, Math.round(rulerY) + 0.5);
  ctx.stroke();

  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  for (let value = start; value <= end + step * 0.5; value += step) {
    const x = toX(value);
    if (x < left - 1 || x > left + plotWidth + 1) continue;
    ctx.strokeStyle = PALETTE.gridStrong;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, rulerY - 4);
    ctx.lineTo(Math.round(x) + 0.5, rulerY + 4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(value.toFixed(digits), x, rulerY - 7);
  }

  ctx.fillStyle = PALETTE.dim;
  ctx.font = `600 9px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('POSITION / m  ·  STROBE 0.5 s', left + plotWidth, rulerY - 24);
  ctx.restore();
}

function drawTrack(
  ctx: CanvasRenderingContext2D,
  left: number,
  plotWidth: number,
  trackY: number,
  laneBottom: number,
): void {
  ctx.save();
  ctx.fillStyle = PALETTE.trackFill;
  ctx.fillRect(left, trackY, plotWidth, laneBottom - trackY);

  ctx.strokeStyle = PALETTE.track;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, Math.round(trackY) + 0.5);
  ctx.lineTo(left + plotWidth, Math.round(trackY) + 0.5);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(80, 108, 136, 0.3)';
  ctx.lineWidth = 1;
  for (let x = left + 4; x < left + plotWidth; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, trackY + 8);
    ctx.lineTo(x + 6, trackY + 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStartLine(
  ctx: CanvasRenderingContext2D,
  left: number,
  plotWidth: number,
  rulerY: number,
  trackY: number,
  startX: number,
): void {
  if (startX < left || startX > left + plotWidth) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(91, 157, 255, 0.35)';
  ctx.setLineDash([4, 5]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.round(startX) + 0.5, rulerY + 6);
  ctx.lineTo(Math.round(startX) + 0.5, trackY + 10);
  ctx.stroke();
  ctx.restore();
}

function drawDistanceTrail(
  ctx: CanvasRenderingContext2D,
  left: number,
  trackY: number,
  startX: number,
  cartX: number,
  color: string,
): void {
  if (Math.abs(cartX - startX) < 2) return;
  ctx.save();
  ctx.strokeStyle = hexAlpha(color, 0.35);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(Math.max(startX, left), trackY + 5);
  ctx.lineTo(cartX, trackY + 5);
  ctx.stroke();
  ctx.restore();
}

function drawStrobePins(
  ctx: CanvasRenderingContext2D,
  left: number,
  plotWidth: number,
  trackY: number,
  trail: readonly { t: number; x: number }[],
  toX: (metres: number) => number,
  color: string,
): void {
  if (trail.length === 0) return;
  ctx.save();
  for (let index = 0; index < trail.length; index += 1) {
    const x = toX(trail[index].x);
    if (x < left + 2 || x > left + plotWidth - 2) continue;
    const recent = index === trail.length - 1;
    const alpha = recent ? 0.72 : 0.34;
    ctx.strokeStyle = hexAlpha(color, alpha);
    ctx.fillStyle = hexAlpha(color, alpha);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, trackY - 8);
    ctx.lineTo(Math.round(x) + 0.5, trackY);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, trackY - 9, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCart(
  ctx: CanvasRenderingContext2D,
  x: number,
  trackY: number,
  cart: RenderCart,
): void {
  const bodyWidth = 58;
  const bodyHeight = 26;
  const bodyBottom = trackY - 12;
  const bodyTop = bodyBottom - bodyHeight;
  const wheelRadius = 6.5;
  const wheelY = trackY - wheelRadius;

  ctx.save();

  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x, trackY + 2, 34, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wheels.
  for (const offset of [-17, 17]) {
    ctx.beginPath();
    ctx.arc(x + offset, wheelY, wheelRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#0a1119';
    ctx.fill();
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + offset, wheelY, 2, 0, Math.PI * 2);
    ctx.fillStyle = hexAlpha(cart.color, 0.8);
    ctx.fill();
  }

  // Body.
  const gradient = ctx.createLinearGradient(0, bodyTop, 0, bodyBottom);
  gradient.addColorStop(0, hexAlpha(cart.color, 0.98));
  gradient.addColorStop(1, hexAlpha(cart.color, 0.62));
  roundedRect(ctx, x - bodyWidth / 2, bodyTop, bodyWidth, bodyHeight, 6);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = hexAlpha(cart.color, 1);
  ctx.lineWidth = 1;
  ctx.stroke();

  // Top highlight.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(x - bodyWidth / 2 + 8, bodyTop + 1.5);
  ctx.lineTo(x + bodyWidth / 2 - 8, bodyTop + 1.5);
  ctx.stroke();

  // Mass label.
  ctx.fillStyle = '#04121a';
  ctx.font = `600 10px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${cart.mass.toFixed(1)} kg`, x, bodyTop + bodyHeight / 2 + 0.5);

  ctx.restore();
}

function drawVectors(
  ctx: CanvasRenderingContext2D,
  cartX: number,
  trackY: number,
  cart: RenderCart,
): void {
  const bodyTop = trackY - 38;
  const bodyCenter = trackY - 25;

  // Applied force, above the cart.
  if (Math.abs(cart.appliedForce) > 0.05) {
    const direction = Math.sign(cart.appliedForce);
    const length = 22 + Math.min(Math.abs(cart.appliedForce) / 40, 1) * 70;
    const y = bodyTop - 22;
    drawArrow(ctx, cartX, y, cartX + direction * length, PALETTE.applied, 2);
    ctx.save();
    ctx.fillStyle = PALETTE.applied;
    ctx.font = `600 9px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `F ${Math.abs(cart.appliedForce).toFixed(1)} N`,
      cartX + (direction * length) / 2,
      y - 6,
    );
    ctx.restore();
  }

  // Velocity, beside the cart.
  if (Math.abs(cart.velocity) > 0.05) {
    const direction = Math.sign(cart.velocity);
    const length = 22 + Math.min(Math.abs(cart.velocity) / 12, 1) * 60;
    const start = cartX + direction * 34;
    const y = bodyCenter;
    drawArrow(ctx, start, y, start + direction * length, PALETTE.velocity, 2);
    ctx.save();
    ctx.fillStyle = PALETTE.velocity;
    ctx.font = `600 9px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `v ${Math.abs(cart.velocity).toFixed(1)} m/s`,
      start + (direction * length) / 2,
      y - 6,
    );
    ctx.restore();
  }

  // Friction, below the track.
  if (Math.abs(cart.frictionForce) > 0.05) {
    const direction = Math.sign(cart.frictionForce);
    const length = 22 + Math.min(Math.abs(cart.frictionForce) / 40, 1) * 60;
    const y = trackY + 24;
    drawArrow(ctx, cartX, y, cartX + direction * length, PALETTE.friction, 2);
    ctx.save();
    ctx.fillStyle = PALETTE.friction;
    ctx.font = `600 9px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      `f ${Math.abs(cart.frictionForce).toFixed(1)} N`,
      cartX + (direction * length) / 2,
      y + 6,
    );
    ctx.restore();
  }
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
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2 - direction * head * 0.7, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y);
  ctx.lineTo(x2 - direction * head, y - 4);
  ctx.lineTo(x2 - direction * head, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
