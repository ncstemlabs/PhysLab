import { formatNumber } from '../../../lib/format';
import type { FrictionSimConfig } from './config';
import {
  horizontalDirection,
  slopeDirection,
  type DirectionInfo,
} from './labels';
import type { FrictionSimulation } from './useFrictionSimulation';
import { VECTOR_COLORS } from './vectors';

interface FrictionVisualsProps {
  config: FrictionSimConfig;
  sim: FrictionSimulation;
}

interface BarRowProps {
  label: string;
  color: string;
  value: number;
  max: number;
}

function BarRow({ label, color, value, max }: BarRowProps) {
  const ratio = max > 0 ? Math.min(Math.abs(value) / max, 1) : 0;
  return (
    <div className="fbar-row">
      <span className="fbar-row__label">
        <span className="fbar-row__dot" style={{ background: color }} aria-hidden="true" />
        {label}
      </span>
      <div className="fbar-track" aria-hidden="true">
        <span
          className="fbar-fill"
          style={{
            width: `${ratio * 100}%`,
            minWidth: ratio > 0 ? 2 : 0,
            background: color,
          }}
        />
      </div>
      <span className="fbar-row__value">
        {formatNumber(Math.abs(value), 2)}
        <small>N</small>
      </span>
    </div>
  );
}

interface ForceRow {
  key: string;
  label: string;
  color: string;
  magnitude: number;
  direction: DirectionInfo;
}

interface ForceListProps {
  rows: ForceRow[];
}

function ForceList({ rows }: ForceListProps) {
  const max = Math.max(...rows.map((row) => row.magnitude), 1e-6);
  return (
    <ul className="force-list">
      {rows.map((row) => {
        const ratio = Math.min(row.magnitude / max, 1);
        return (
          <li
            key={row.key}
            className="force-row"
            aria-label={`${row.label}: ${formatNumber(row.magnitude, 2)} newtons, ${row.direction.word}`}
          >
            <span className="force-row__name">
              <i style={{ background: row.color }} aria-hidden="true" />
              {row.label}
            </span>
            <span className="force-row__arrow" title={row.direction.word} aria-hidden="true">
              {row.direction.arrow}
            </span>
            <span className="force-row__value">
              {formatNumber(row.magnitude, 2)} <small>N</small>
            </span>
            <span className="force-row__bar" aria-hidden="true">
              <i
                style={{
                  width: `${ratio * 100}%`,
                  minWidth: ratio > 0 ? 2 : 0,
                  background: row.color,
                }}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function FrictionVisuals({ sim }: FrictionVisualsProps) {
  const { dynamics } = sim;
  const isIncline = dynamics.mode === 'incline';

  const driving =
    dynamics.mode === 'horizontal'
      ? { label: 'Applied force', value: Math.abs(dynamics.appliedForce), color: VECTOR_COLORS.applied }
      : { label: 'Gravity along slope', value: dynamics.parallel, color: VECTOR_COLORS.parallel };

  const barMax = Math.max(
    driving.value,
    dynamics.maxStatic,
    dynamics.kineticMagnitude,
    Math.abs(dynamics.friction),
    1e-6,
  );

  let note: string;
  if (dynamics.mode === 'incline') {
    if (!dynamics.staticConditionHolds) {
      note =
        dynamics.direction > 0 && dynamics.motion === 'sliding'
          ? 'Moving up the slope: gravity and kinetic friction both pull down the slope.'
          : 'tan θ > μs: gravity along the slope beats the static limit, so the block slides down. Kinetic friction is smaller than the old static limit.';
    } else if (dynamics.motion === 'sliding') {
      note = 'Moving up the slope: kinetic friction points down the slope and opposes the motion.';
    } else {
      note =
        'tan θ ≤ μs: gravity along the slope is within the static limit. Static friction matches it, so the net force is zero.';
    }
  } else if (dynamics.regime === 'static') {
    note =
      'Applied force is inside the static limit. Static friction matches it, so the net force is zero.';
  } else if (dynamics.motion === 'starting') {
    note =
      'Applied force has passed the static limit. The static bond breaks and kinetic friction takes over, which is lower than the old static limit.';
  } else {
    note =
      'The block is sliding. Kinetic friction is lower than the static limit and points opposite the motion.';
  }

  const rows: ForceRow[] =
    dynamics.mode === 'horizontal'
      ? [
          {
            key: 'applied',
            label: 'Applied force',
            color: VECTOR_COLORS.applied,
            magnitude: Math.abs(dynamics.appliedForce),
            direction: horizontalDirection(dynamics.appliedForce),
          },
          {
            key: 'friction',
            label: 'Friction',
            color: VECTOR_COLORS.friction,
            magnitude: Math.abs(dynamics.friction),
            direction: horizontalDirection(dynamics.friction),
          },
          {
            key: 'normal',
            label: 'Normal force',
            color: VECTOR_COLORS.normal,
            magnitude: dynamics.normal,
            direction: { arrow: '↑', word: 'up' },
          },
          {
            key: 'gravity',
            label: 'Gravity',
            color: VECTOR_COLORS.gravity,
            magnitude: dynamics.weight,
            direction: { arrow: '↓', word: 'down' },
          },
          {
            key: 'net',
            label: 'Net force',
            color: VECTOR_COLORS.net,
            magnitude: Math.abs(dynamics.net),
            direction: horizontalDirection(dynamics.net),
          },
        ]
      : [
          {
            key: 'gravity',
            label: 'Gravity',
            color: VECTOR_COLORS.gravity,
            magnitude: dynamics.weight,
            direction: { arrow: '↓', word: 'down' },
          },
          {
            key: 'normal',
            label: 'Normal force',
            color: VECTOR_COLORS.normal,
            magnitude: dynamics.normal,
            direction: { arrow: '↖', word: 'out of the slope' },
          },
          {
            key: 'friction',
            label: 'Friction',
            color: VECTOR_COLORS.friction,
            magnitude: Math.abs(dynamics.friction),
            direction: slopeDirection(dynamics.friction),
          },
          {
            key: 'parallel',
            label: 'Parallel component',
            color: VECTOR_COLORS.parallel,
            magnitude: dynamics.parallel,
            direction: { arrow: '↙', word: 'down the slope' },
          },
          {
            key: 'perpendicular',
            label: 'Perpendicular component',
            color: VECTOR_COLORS.perpendicular,
            magnitude: dynamics.perpendicular,
            direction: { arrow: '↘', word: 'into the slope' },
          },
          {
            key: 'net',
            label: 'Net force',
            color: VECTOR_COLORS.net,
            magnitude: Math.abs(dynamics.net),
            direction: slopeDirection(dynamics.net),
          },
        ];

  return (
    <section className="friction-viz" aria-label="Friction and force visualisation">
      <header className="graph-panel__head">
        <div>
          <h3>Friction and forces</h3>
          <p>Live bars compare the driving force with the static limit and kinetic friction.</p>
        </div>
        <span className="graph-panel__badge">Live values</span>
      </header>

      <div className="friction-viz__grid">
        <div className="friction-panel">
          <div className="friction-panel__head">
            <h4>Slip check</h4>
            <span>{isIncline ? 'mg sin θ vs limits' : '|F| vs limits'}</span>
          </div>
          <div className="fbar-group" role="group" aria-label="Friction limits and current friction">
            <BarRow
              label={driving.label}
              color={driving.color}
              value={driving.value}
              max={barMax}
            />
            <BarRow
              label="Static limit"
              color="#7aa7ff"
              value={dynamics.maxStatic}
              max={barMax}
            />
            <BarRow
              label="Kinetic friction"
              color={VECTOR_COLORS.friction}
              value={dynamics.kineticMagnitude}
              max={barMax}
            />
            <BarRow
              label="Current friction"
              color={VECTOR_COLORS.normal}
              value={Math.abs(dynamics.friction)}
              max={barMax}
            />
          </div>
          <p className="friction-panel__note">{note}</p>
        </div>

        <div className="friction-panel">
          <div className="friction-panel__head">
            <h4>Force vectors</h4>
            <span>magnitude · direction</span>
          </div>
          <ForceList rows={rows} />
        </div>
      </div>
    </section>
  );
}
