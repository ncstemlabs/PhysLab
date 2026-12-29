import { useCallback, useState } from 'react';
import { Button } from '../../../components/ui/Controls';
import type { ProjectileSimConfig } from '../simulator/config';
import { EXPERIMENTS } from './experiments';

interface GuidedExperimentsProps {
  onLoad: (config: ProjectileSimConfig) => void;
}

const STORAGE_KEY = 'physlab.projectile.experiments.v1';

/** Read saved notes, ignoring anything that is missing or malformed. */
function loadNotes(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const stored = parsed as Record<string, unknown>;
    const notes: Record<string, string> = {};
    for (const experiment of EXPERIMENTS) {
      const value = stored[experiment.id];
      if (typeof value === 'string') notes[experiment.id] = value.slice(0, 4000);
    }
    return notes;
  } catch {
    return {};
  }
}

function saveNotes(notes: Record<string, string>): void {
  try {
    const trimmed: Record<string, string> = {};
    for (const [key, value] of Object.entries(notes)) {
      if (value.trim() !== '') trimmed[key] = value;
    }
    if (Object.keys(trimmed).length === 0) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    /* Notes still work for this visit when storage is unavailable. */
  }
}

export function GuidedExperiments({ onLoad }: GuidedExperimentsProps) {
  const [notes, setNotes] = useState<Record<string, string>>(loadNotes);

  const updateNote = useCallback((id: string, value: string) => {
    setNotes((current) => {
      const next = { ...current, [id]: value };
      saveNotes(next);
      return next;
    });
  }, []);

  return (
    <div className="experiments experiments--projectile">
      {EXPERIMENTS.map((experiment, index) => (
        <article
          className="experiment experiment--projectile"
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

          <div className="experiment__vars">
            <div>
              <h4>Changing</h4>
              <ul>
                {experiment.changing.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Controlled</h4>
              <ul>
                {experiment.controlled.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="experiment__block">
            <h4>How to run it</h4>
            <ol className="experiment__steps">
              {experiment.steps.map((step) => (
                <li key={step}>{step}</li>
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
              Loads the setup into the control panel above. The simulation does not start by itself.
            </p>
          </footer>

          <details className="experiment__key">
            <summary>
              <span>Expected observation &amp; explanation</span>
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

          <div className="experiment__record">
            <label className="experiment__record-label" htmlFor={`${experiment.id}-notes`}>
              Record your results
            </label>
            <textarea
              id={`${experiment.id}-notes`}
              className="experiment__textarea"
              rows={3}
              spellCheck={false}
              placeholder={experiment.recordPlaceholder}
              value={notes[experiment.id] ?? ''}
              onChange={(event) => updateNote(experiment.id, event.target.value)}
            />
            <span className="experiment__record-hint">Saved in this browser only.</span>
          </div>
        </article>
      ))}
    </div>
  );
}
