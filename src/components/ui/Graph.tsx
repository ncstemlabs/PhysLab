import { useEffect, useRef, useState } from 'react';
import { MONO, hexAlpha } from '../../lib/canvas';

export interface GraphPoint {
  x: number;
  y: number;
}

export interface GraphSeries {
  label: string;
  color: string;
  points: readonly GraphPoint[];
}

interface LineGraphProps {
  title: string;
  xLabel: string;
  yLabel: string;
  series: readonly GraphSeries[];
  xMax: number;
  markerX?: number;
  emptyLabel?: string;
  /** Optional lower bound for the y axis, for quantities that cannot go below it. */
  minY?: number;
  /** Word used for the series count in comparison mode, e.g. "carts" or "objects". */
  seriesNoun?: string;
}

const PAD = { left: 46, right: 14, top: 24, bottom: 30 };

/**
 * A small canvas line graph. It draws only the data it is given: the caller
 * supplies real simulation samples (or analytic samples), never fake motion.
 */
export function LineGraph({
  title,
  xLabel,
  yLabel,
  series,
  xMax,
  markerX,
  emptyLabel = 'Press play to record data.',
  minY,
  seriesNoun = 'carts',
}: LineGraphProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 320, height: 150 });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      setSize({ width: Math.max(Math.round(box.width), 80), height: Math.round(box.height) });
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
    drawGraph(ctx, size.width, size.height, {
      series,
      xMax,
      markerX,
      xLabel,
      yLabel,
      emptyLabel,
      minY,
    });
  }, [series, xMax, markerX, xLabel, yLabel, emptyLabel, minY, size]);

  const latest = series
    .map((item) => {
      const value =
        markerX !== undefined
          ? valueAt(item.points, markerX)
          : (item.points[item.points.length - 1]?.y ?? null);
      return value === null ? item.label : `${item.label} ${value.toFixed(2)}`;
    })
    .join(', ');

  return (
    <figure className="graph-card">
      <figcaption className="graph-card__head">
        <h4>{title}</h4>
        <span>{series.length > 1 ? `${series.length} ${seriesNoun}` : 'Live'}</span>
      </figcaption>
      <div className="graph-canvas-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="graph-canvas"
          role="img"
          aria-label={`${title}. ${yLabel}. Latest values: ${latest}.`}
        />
      </div>
    </figure>
  );
}

interface DrawOptions {
  series: readonly GraphSeries[];
  xMax: number;
  markerX?: number;
  xLabel: string;
  yLabel: string;
  emptyLabel: string;
  minY?: number;
}

function drawGraph(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: DrawOptions,
): void {
  const { series, xMax, markerX, xLabel, yLabel, emptyLabel, minY } = options;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#070d15';
  ctx.fillRect(0, 0, width, height);

  const plotWidth = Math.max(width - PAD.left - PAD.right, 20);
  const plotHeight = Math.max(height - PAD.top - PAD.bottom, 20);
  const xLimit = Math.max(xMax, 1);

  let yMin = 0;
  let yMax = 0;
  let pointCount = 0;
  for (const item of series) {
    for (const point of item.points) {
      yMin = Math.min(yMin, point.y);
      yMax = Math.max(yMax, point.y);
      pointCount += 1;
    }
  }
  if (yMax - yMin < 1e-9) {
    if (yMax > 0) {
      yMin = 0;
      yMax = yMax * 1.15 + 0.1;
    } else if (yMax < 0) {
      yMin = yMin * 1.15 - 0.1;
      yMax = 0;
    } else {
      yMin = 0;
      yMax = 1;
    }
  } else {
    const pad = (yMax - yMin) * 0.1;
    yMin -= pad;
    yMax += pad;
  }
  if (minY !== undefined) yMin = Math.max(yMin, minY);

  const xToPx = (x: number) => PAD.left + (Math.max(x, 0) / xLimit) * plotWidth;
  const yToPx = (y: number) => PAD.top + plotHeight - ((y - yMin) / (yMax - yMin)) * plotHeight;

  // Plot background and grid.
  ctx.fillStyle = '#080f18';
  ctx.fillRect(PAD.left, PAD.top, plotWidth, plotHeight);
  ctx.strokeStyle = 'rgba(122, 148, 176, 0.13)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = Math.round(PAD.top + (plotHeight / 4) * i) + 0.5;
    ctx.beginPath();
    ctx.moveTo(PAD.left, y);
    ctx.lineTo(PAD.left + plotWidth, y);
    ctx.stroke();
    const x = Math.round(PAD.left + (plotWidth / 4) * i) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, PAD.top);
    ctx.lineTo(x, PAD.top + plotHeight);
    ctx.stroke();
  }

  // Zero line.
  if (yMin < 0 && yMax > 0) {
    const zeroY = Math.round(yToPx(0)) + 0.5;
    ctx.strokeStyle = 'rgba(122, 148, 176, 0.3)';
    ctx.beginPath();
    ctx.moveTo(PAD.left, zeroY);
    ctx.lineTo(PAD.left + plotWidth, zeroY);
    ctx.stroke();
  }

  // Axis labels and ticks.
  ctx.fillStyle = 'rgba(150, 170, 192, 0.8)';
  ctx.font = `500 9px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const yDigits = yMax - yMin < 2 ? 2 : yMax - yMin < 20 ? 1 : 0;
  for (let i = 0; i <= 4; i += 1) {
    const value = yMin + ((yMax - yMin) / 4) * i;
    ctx.fillText(value.toFixed(yDigits), PAD.left - 8, yToPx(value));
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const xDigits = xLimit < 2 ? 2 : xLimit < 10 ? 1 : 0;
  for (let i = 0; i <= 4; i += 1) {
    const value = (xLimit / 4) * i;
    ctx.fillText(value.toFixed(xDigits), PAD.left + (plotWidth / 4) * i, PAD.top + plotHeight + 8);
  }

  ctx.fillStyle = 'rgba(120, 142, 166, 0.85)';
  ctx.font = `600 9px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(yLabel, PAD.left, PAD.top - 9);
  ctx.textAlign = 'right';
  ctx.fillText(xLabel, PAD.left + plotWidth, height - 4);

  if (pointCount < 2) {
    ctx.fillStyle = 'rgba(150, 170, 192, 0.7)';
    ctx.font = `500 10px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emptyLabel, PAD.left + plotWidth / 2, PAD.top + plotHeight / 2);
    return;
  }

  // Series.
  for (const item of series) {
    if (item.points.length < 2) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD.left, PAD.top, plotWidth, plotHeight);
    ctx.clip();

    if (series.length === 1) {
      ctx.beginPath();
      ctx.moveTo(xToPx(item.points[0].x), yToPx(Math.max(yMin, 0)));
      for (const point of item.points) ctx.lineTo(xToPx(point.x), yToPx(point.y));
      ctx.lineTo(xToPx(item.points[item.points.length - 1].x), yToPx(Math.max(yMin, 0)));
      ctx.closePath();
      ctx.fillStyle = hexAlpha(item.color, 0.08);
      ctx.fill();
    }

    ctx.beginPath();
    item.points.forEach((point, index) => {
      const x = xToPx(point.x);
      const y = yToPx(point.y);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // Playhead and current points.
  if (markerX !== undefined && markerX >= 0 && markerX <= xLimit) {
    const markerPx = xToPx(markerX);
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 238, 247, 0.28)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(markerPx, PAD.top);
    ctx.lineTo(markerPx, PAD.top + plotHeight);
    ctx.stroke();
    ctx.restore();

    for (const item of series) {
      const value = valueAt(item.points, markerX);
      if (value === null) continue;
      ctx.beginPath();
      ctx.arc(markerPx, yToPx(value), 3, 0, Math.PI * 2);
      ctx.fillStyle = item.color;
      ctx.fill();
      ctx.strokeStyle = '#070d15';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // Legend for comparison mode.
  if (series.length > 1) {
    ctx.font = `500 9px ${MONO}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let x = PAD.left + 8;
    const y = PAD.top + 10;
    for (const item of series) {
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 12, y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(200, 214, 230, 0.85)';
      ctx.fillText(item.label, x + 16, y);
      x += 16 + ctx.measureText(item.label).width + 14;
    }
  }
}

function valueAt(points: readonly GraphPoint[], x: number): number | null {
  if (points.length === 0) return null;
  if (x <= points[0].x) return points[0].y;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    if (x <= current.x) {
      const span = current.x - previous.x;
      if (span <= 0) return current.y;
      const ratio = (x - previous.x) / span;
      return previous.y + (current.y - previous.y) * ratio;
    }
  }
  return points[points.length - 1].y;
}
