import { useCallback, useState } from 'react';
import { Button } from '../../../components/ui/Controls';
import type { CircularSimConfig } from '../simulator/config';
import { CIRCULAR_EXPERIMENTS } from './experiments';

interface GuidedExperimentsProps {
  onLoad: (config: CircularSimConfig) => void;
}

type Results = Record<string, string>;

const STORAGE_KEY = 'physlab.circular.experiments.v1';
const MAX_CELL_LENGTH = 48;

function cellKey(experimentId: string, row: number, column: number): string {
  return `${experimentId}|${row}|${column}`;
}

/** Read saved table entries, ignoring anything missing or malformed. */
function loadResults(): Results {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const stored = parsed as Record<string, unknown>;
    const results: Results = {};
    for (const experiment of CIRCULAR_EXPERIMENTS) {
      experiment.table.rows.forEach((_, row) => {
        experiment.table.columns.forEach((__, column) => {
          const key = cellKey(experiment.id, row, column);
          const value = stored[key];
          if (typeof value === 'string' && value !== '') {
            results[key] = value.slice(0, MAX_CELL_LENGTH);
          }
        });
      });
    }
    return results;
  } catch {
    return {};
  }
}

/** Save results. Storage can be unavailable, so failures are ignored. */
function saveResults(results: Results): void {
  try {
    const compact: Results = {};
    for (const [key, value] of Object.entries(results)) {
      if (value.trim() !== '') compact[key] = value.slice(0, MAX_CELL_LENGTH);
    }
    if (Object.keys(compact).length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    }
  } catch {
    /* Results still work for this visit. */
  }
}

export function GuidedExperiments({ onLoad }: GuidedExperimentsProps) {
  const [results, setResults] = useState<Results>(loadResults);

  const updateCell = useCallback((key: string, value: string) => {
    setResults((current) => {
      const next = { ...current, [key]: value.slice(0, MAX_CELL_LENGTH) };
      saveResults(next);
      return next;
    });
  }, []);

  const clearExperiment = useCallback((experimentId: string) => {
    setResults((current) => {
      const next: Results = {};
      for (const [key, value] of Object.entries(current)) {
        if (!key.startsWith(`${experimentId}|`)) next[key] = value;
      }
      saveResults(next);
      return next;
    });
  }, []);

  return (
    <div className="experiments experiments--circular">
      {CIRCULAR_EXPERIMENTS.map((experiment, index) => {
        const hasValues = experiment.table.rows.some((_, row) =>
          experiment.table.columns.some(
            (__, column) => (results[cellKey(experiment.id, row, column)] ?? '') !== '',
          ),
        );

        return (
          <article
            className="experiment experiment--circular"
            key={experiment.id}
            aria-labelledby={`${experiment.id}-title`}
          >
            <header className="experiment__head">
              <p className="experiment__index">
                Experiment {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="experiment__title" id={`${experiment.id}-title`}>
                {experiment.title}
              </h3>
              <div className="experiment__research">
                <h4>Research question</h4>
                <p>{experiment.question}</p>
              </div>
            </header>

            <dl className="experiment__vars experiment__vars--three">
              <div>
                <dt>Independent variable</dt>
                <dd>{experiment.independent}</dd>
              </div>
              <div>
                <dt>Dependent variable</dt>
                <dd>{experiment.dependent}</dd>
              </div>
              <div>
                <dt>Controlled variables</dt>
                <dd>
                  <ul>
                    {experiment.controlled.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>

            <div className="experiment__block">
              <h4>Instructions</h4>
              <ol className="experiment__steps">
                {experiment.steps.map((step, stepIndex) => (
                  <li key={stepIndex}>{step}</li>
                ))}
              </ol>
            </div>

            <footer className="experiment__actions experiment__actions--stack">
              <div className="experiment__action-buttons">
                {experiment.actions.map((action, actionIndex) => (
                  <Button
                    key={action.label}
                    variant={actionIndex === 0 ? 'primary' : 'secondary'}
                    onClick={() => onLoad(action.config)}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
              <p className="experiment__action-note">
                Loads the setup into the simulator above and starts the run. Press Pause, then use
                Step +0.1 s to inspect readings at chosen times. Changing radius, speed, ω,
                direction, motion type, a_t or duration resets the run to t = 0; changing mass or
                the speed/ω control mode does not. Hover or tap a graph to inspect recorded samples.
              </p>
            </footer>

            <div className="experiment__table-wrap">
              <h4 className="experiment__table-title">Results table</h4>
              <div className="results-table-scroll">
                <table className="results-table">
                  <caption className="sr-only">
                    {experiment.title}: results table to fill in from the simulator.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Trial</th>
                      {experiment.table.columns.map((column) => (
                        <th key={column} scope="col">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {experiment.table.rows.map((row, rowIndex) => (
                      <tr key={row}>
                        <th scope="row">{row}</th>
                        {experiment.table.columns.map((column, columnIndex) => {
                          const key = cellKey(experiment.id, rowIndex, columnIndex);
                          return (
                            <td key={column}>
                              <input
                                className="results-input"
                                type="text"
                                inputMode="text"
                                autoComplete="off"
                                spellCheck={false}
                                maxLength={MAX_CELL_LENGTH}
                                placeholder="—"
                                value={results[key] ?? ''}
                                aria-label={`${experiment.title}. ${row}. ${column}`}
                                onChange={(event) => updateCell(key, event.target.value)}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="results-table__foot">
                <span>Read the values from the simulator and type them here. Saved in this browser only.</span>
                {hasValues ? (
                  <button
                    type="button"
                    className="experiment-progress__reset"
                    onClick={() => clearExperiment(experiment.id)}
                  >
                    Clear table
                  </button>
                ) : null}
              </div>
            </div>

            <details className="experiment__key">
              <summary>
                <span>Expected observations &amp; explanation</span>
                <span className="experiment__key-hint">Open after you test</span>
              </summary>
              <div className="experiment__key-body">
                <div className="experiment__block">
                  <h4>What you should observe</h4>
                  <p>{experiment.observe}</p>
                </div>
                <div className="experiment__block experiment__block--explain">
                  <h4>Why it happens</h4>
                  <p>{experiment.explanation}</p>
                </div>
              </div>
            </details>
          </article>
        );
      })}
    </div>
  );
}
