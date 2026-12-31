import { formatNumber, signedFixed } from '../../../lib/format';

interface BeforeAfterChartProps {
  title: string;
  unit: string;
  before: number;
  /** Null until the collision has happened. */
  after: number | null;
  signed?: boolean;
  afterColor: string;
}

const WIDTH = 320;
const HEIGHT = 196;
const PAD = { left: 48, right: 10, top: 16, bottom: 34 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;
const BEFORE_COLOR = '#55749a';

/**
 * Small SVG before/after bar chart. Both bars share one scale, so equal heights
 * mean the quantity is conserved and a shorter after bar shows the loss.
 */
export function BeforeAfterChart({
  title,
  unit,
  before,
  after,
  signed = false,
  afterColor,
}: BeforeAfterChartProps) {
  const values = after === null ? [before] : [before, after];
  let lo: number;
  let hi: number;
  if (signed) {
    lo = Math.min(0, ...values);
    hi = Math.max(0, ...values);
    if (hi - lo < 1e-9) {
      lo = -1;
      hi = 1;
    }
    const pad = (hi - lo) * 0.18;
    lo -= pad;
    hi += pad;
  } else {
    lo = 0;
    hi = Math.max(...values, 0);
    hi = hi < 1e-9 ? 1 : hi * 1.18;
  }

  const yOf = (value: number) => PAD.top + PLOT_H - ((value - lo) / (hi - lo)) * PLOT_H;
  const zeroY = yOf(0);
  const fmt = (value: number) => (signed ? signedFixed(value, 2) : formatNumber(value, 2));
  const columns = [
    { key: 'before', label: 'Before', value: before as number | null, color: BEFORE_COLOR },
    { key: 'after', label: 'After', value: after, color: afterColor },
  ];
  const columnWidth = PLOT_W / 2;
  const barWidth = Math.min(58, columnWidth * 0.46);
  const digits = hi - lo >= 20 ? 1 : 2;
  const ticks = [0, 1, 2, 3].map((index) => lo + ((hi - lo) * index) / 3);
  const labelY = PAD.top + PLOT_H + 20;
  const aria =
    after === null
      ? `${title} before and after. Before: ${fmt(before)} ${unit}. After: not available yet.`
      : `${title} before and after. Before: ${fmt(before)} ${unit}. After: ${fmt(after)} ${unit}.`;

  return (
    <figure className="ba-chart">
      <figcaption className="ba-chart__head">
        <h5>{title}</h5>
        <span>{unit}</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={aria}
        preserveAspectRatio="xMidYMid meet"
      >
        {ticks.map((tick, index) => (
          <g key={index}>
            <line
              x1={PAD.left}
              x2={PAD.left + PLOT_W}
              y1={yOf(tick)}
              y2={yOf(tick)}
              stroke="rgba(122, 148, 176, 0.13)"
              strokeWidth="1"
            />
            <text
              x={PAD.left - 7}
              y={yOf(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="ba-chart__tick"
            >
              {tick.toFixed(digits)}
            </text>
          </g>
        ))}

        {signed ? (
          <line
            x1={PAD.left}
            x2={PAD.left + PLOT_W}
            y1={zeroY}
            y2={zeroY}
            stroke="rgba(148, 180, 214, 0.42)"
            strokeWidth="1"
          />
        ) : null}

        {columns.map((column, index) => {
          const cx = PAD.left + columnWidth * (index + 0.5);
          const value = column.value;

          if (value === null) {
            return (
              <g key={column.key}>
                <rect
                  x={cx - barWidth / 2}
                  y={zeroY - 28}
                  width={barWidth}
                  height={28}
                  rx="4"
                  fill="none"
                  stroke="rgba(148, 180, 214, 0.28)"
                  strokeDasharray="4 4"
                />
                <text
                  x={cx}
                  y={zeroY - 13}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="ba-chart__tick"
                >
                  —
                </text>
              </g>
            );
          }

          const valueY = yOf(value);
          const rawHeight = Math.abs(valueY - zeroY);
          const height = value === 0 ? 0 : Math.max(rawHeight, 2);
          const rectY = value >= 0 ? zeroY - height : zeroY;
          const textY = value >= 0 ? zeroY - height - 7 : zeroY + height + 13;

          return (
            <g key={column.key}>
              {height > 0 ? (
                <rect
                  x={cx - barWidth / 2}
                  y={rectY}
                  width={barWidth}
                  height={height}
                  rx="4"
                  fill={column.color}
                />
              ) : null}
              <text x={cx} y={textY} textAnchor="middle" className="ba-chart__value">
                {fmt(value)}
              </text>
            </g>
          );
        })}

        {columns.map((column, index) => (
          <text
            key={`label-${column.key}`}
            x={PAD.left + columnWidth * (index + 0.5)}
            y={labelY}
            textAnchor="middle"
            className={`ba-chart__label${column.value === null ? ' is-dim' : ''}`}
          >
            {column.label}
          </text>
        ))}
      </svg>
    </figure>
  );
}
