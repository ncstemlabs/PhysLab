import { useMemo, useState } from 'react';
import { SegmentedControl, Slider } from '../../components/ui/Controls';
import { formatNumber, signedFixed } from '../../lib/format';
import {
  compareSurfaces,
  type SurfaceId,
  type SurfaceMaterial,
} from '../../physics/friction';
import { SURFACE_LOOK } from './simulator/config';
import { horizontalDirection } from './simulator/labels';

type PairId = 'ice-wood' | 'wood-concrete' | 'rubber-steel';

interface ComparePair {
  id: PairId;
  label: string;
  surfaceIds: readonly SurfaceId[];
}

const COMPARE_PAIRS: readonly ComparePair[] = [
  { id: 'ice-wood', label: 'Ice vs wood', surfaceIds: ['ice', 'wood'] },
  { id: 'wood-concrete', label: 'Wood vs concrete', surfaceIds: ['wood', 'concrete'] },
  { id: 'rubber-steel', label: 'Rubber vs steel', surfaceIds: ['rubber', 'steel'] },
];

const PAIR_OPTIONS = COMPARE_PAIRS.map((pair) => ({
  value: pair.id,
  label: pair.label,
  hint: `Compare ${pair.label.toLowerCase()} with the same block and push`,
}));

function swatchBackground(surface: SurfaceMaterial): string {
  const look = SURFACE_LOOK[surface.id];
  return `linear-gradient(135deg, ${look.highlight}, ${look.color} 45%, ${look.base})`;
}

function motionText(moves: boolean, direction: -1 | 0 | 1): string {
  if (!moves) return 'Stays at rest';
  const dir = horizontalDirection(direction);
  return `Slides ${dir.word}`;
}

export function SurfaceComparison() {
  const [pairId, setPairId] = useState<PairId>('ice-wood');
  const [mass, setMass] = useState(10);
  const [appliedForce, setAppliedForce] = useState(80);

  const pair = COMPARE_PAIRS.find((entry) => entry.id === pairId) ?? COMPARE_PAIRS[0];
  const rows = useMemo(() => compareSurfaces(mass, appliedForce), [mass, appliedForce]);
  const pairRows = rows.filter((row) => pair.surfaceIds.includes(row.surface.id));

  const pushDir = horizontalDirection(appliedForce);
  const pushText =
    Math.abs(appliedForce) < 0.005
      ? 'no push'
      : `${signedFixed(appliedForce, 1)} N ${pushDir.word}`;
  const selectionText = pairRows
    .map((row) => `${row.surface.name} ${row.moves ? 'slides' : 'stays at rest'}`)
    .join(' · ');

  return (
    <div className="comparison comparison--friction">
      <div className="comparison-controls">
        <div className="comparison-controls__head">
          <div>
            <h3>Same block, same push, different surfaces</h3>
            <p>
              Both cards use one 10.0 kg block and one applied force. Change the block or the push
              to see how each surface responds.
            </p>
          </div>
        </div>

        <div className="comparison-controls__grid">
          <SegmentedControl<PairId>
            label="Comparison preset"
            options={PAIR_OPTIONS}
            value={pairId}
            onChange={setPairId}
          />
          <Slider
            id="compare-mass"
            label="Object mass"
            value={mass}
            min={0.5}
            max={50}
            step={0.5}
            unit="kg"
            digits={1}
            numberInput
            hint="Same mass on both surfaces."
            onChange={setMass}
          />
          <Slider
            id="compare-force"
            label="Applied force"
            value={appliedForce}
            min={-200}
            max={200}
            step={0.5}
            unit="N"
            digits={1}
            numberInput
            hint="Positive pushes right, negative pushes left. Same push on both surfaces."
            onChange={setAppliedForce}
          />
        </div>
      </div>

      <div className="comparison-summary" role="status" aria-live="polite">
        <span className="comparison-summary__pair">{pair.label}</span>
        <span>
          {mass.toFixed(1)} kg · {pushText}
        </span>
        <span className="comparison-summary__result">{selectionText}</span>
      </div>

      <div className="comparison-grid comparison-grid--friction">
        {pairRows.map((row) => {
          const { surface, dynamics, moves } = row;
          const look = SURFACE_LOOK[surface.id];
          const frictionDir = horizontalDirection(dynamics.friction);
          const accelDir = horizontalDirection(dynamics.acceleration);
          return (
            <article
              key={surface.id}
              className={`compare-card${moves ? ' is-moving' : ' is-holding'}`}
              style={{ '--surface-color': look.color } as React.CSSProperties}
              aria-labelledby={`compare-${surface.id}-title`}
            >
              <header className="compare-card__head">
                <span
                  className="surface-chip"
                  style={{ background: swatchBackground(surface) }}
                  aria-hidden="true"
                />
                <div className="compare-card__title">
                  <h3 id={`compare-${surface.id}-title`}>{surface.name}</h3>
                  <p>{surface.note}</p>
                </div>
                <span
                  className={`phase-pill phase-pill--${moves ? 'kinetic' : 'static'}`}
                >
                  {motionText(moves, dynamics.direction)}
                </span>
              </header>

              <dl className="compare-card__stats">
                <div>
                  <dt>Static coefficient μs</dt>
                  <dd>{formatNumber(dynamics.muS, 2)}</dd>
                </div>
                <div>
                  <dt>Kinetic coefficient μk</dt>
                  <dd>{formatNumber(dynamics.muK, 2)}</dd>
                </div>
                <div>
                  <dt>Maximum static friction fs(max)</dt>
                  <dd>
                    {formatNumber(dynamics.maxStatic, 2)} <span className="compare-card__unit">N</span>
                  </dd>
                </div>
                <div>
                  <dt>Kinetic friction fk</dt>
                  <dd>
                    {formatNumber(dynamics.kineticMagnitude, 2)}{' '}
                    <span className="compare-card__unit">N</span>
                  </dd>
                </div>
                <div>
                  <dt>Friction force</dt>
                  <dd>
                    {formatNumber(Math.abs(dynamics.friction), 2)}{' '}
                    <span className="compare-card__unit">N</span>
                    <span className="compare-card__dir" aria-label={frictionDir.word}>
                      {' '}
                      {frictionDir.arrow}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Acceleration</dt>
                  <dd>
                    {signedFixed(dynamics.acceleration, 2)}{' '}
                    <span className="compare-card__unit">m/s²</span>
                    {moves ? (
                      <span className="compare-card__dir" aria-label={accelDir.word}>
                        {' '}
                        {accelDir.arrow}
                      </span>
                    ) : null}
                  </dd>
                </div>
                <div className="compare-card__verdict">
                  <dt>Does it move?</dt>
                  <dd>
                    {moves
                      ? `Yes — slides ${horizontalDirection(dynamics.direction).word}`
                      : 'No — static friction holds it at rest'}
                  </dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>

      <div className="compare-table-panel">
        <div className="compare-table-panel__head">
          <h3>All five surfaces at this push</h3>
          <p>
            {mass.toFixed(1)} kg block · {pushText}. The selected pair is highlighted.
          </p>
        </div>
        <div
          className="compare-table-wrap"
          role="region"
          aria-label="Surface comparison table, scrolls sideways on small screens"
          tabIndex={0}
        >
          <table className="friction-table">
            <caption className="sr-only">
              All five surfaces for the same {mass.toFixed(1)} kg block and applied force of{' '}
              {signedFixed(appliedForce, 1)} newtons.
            </caption>
            <thead>
              <tr>
                <th scope="col">Surface</th>
                <th scope="col">μs</th>
                <th scope="col">μk</th>
                <th scope="col">Max static friction (N)</th>
                <th scope="col">Friction force (N)</th>
                <th scope="col">Acceleration (m/s²)</th>
                <th scope="col">Moves?</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const { surface, dynamics, moves } = row;
                const selected = pair.surfaceIds.includes(surface.id);
                const frictionDir = horizontalDirection(dynamics.friction);
                return (
                  <tr key={surface.id} className={selected ? 'is-selected' : undefined}>
                    <th scope="row">
                      <span
                        className="surface-chip surface-chip--small"
                        style={{ background: swatchBackground(surface) }}
                        aria-hidden="true"
                      />
                      {surface.name}
                    </th>
                    <td>{formatNumber(dynamics.muS, 2)}</td>
                    <td>{formatNumber(dynamics.muK, 2)}</td>
                    <td>{formatNumber(dynamics.maxStatic, 2)}</td>
                    <td>
                      {formatNumber(Math.abs(dynamics.friction), 2)}{' '}
                      <span className="friction-table__dir">{frictionDir.arrow}</span>
                    </td>
                    <td>{signedFixed(dynamics.acceleration, 2)}</td>
                    <td>
                      <span className={`compare-result ${moves ? 'is-moving' : 'is-holding'}`}>
                        {moves ? 'Yes' : 'No'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="comparison-note">
        <strong>About these numbers:</strong> the coefficients are approximate dry-contact values
        for comparing surfaces. Actual friction varies with surface condition, material, finish,
        temperature, moisture, wear and environment. Use the coefficients as a model, not as an
        exact prediction for a real object.
      </div>
    </div>
  );
}
