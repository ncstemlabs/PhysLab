import { useCallback, useState } from 'react';
import { Button } from '../../../components/ui/Controls';
import type { InertiaSimConfig } from '../simulator/config';
import { EXPERIMENTS, type InertiaExperiment } from './experiments';

interface GuidedExperimentsProps {
  onLoad: (config: InertiaSimConfig) => void;
}

type Outcome = 'right' | 'wrong';
type Progress = Record<string, Outcome>;

interface CardState {
  choice: number | null;
  revealed: boolean;
}

interface TrackerState {
  progress: Progress;
  cards: Record<string, CardState>;
}

const STORAGE_KEY = 'physlab.inertia.experiments.v1';

/** Read saved results, ignoring anything that is missing or malformed. */
function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const stored = parsed as Record<string, unknown>;
    const result: Progress = {};
    for (const experiment of EXPERIMENTS) {
      const value = stored[experiment.id];
      if (value === 'right' || value === 'wrong') result[experiment.id] = value;
    }
    return result;
  } catch {
    return {};
  }
}

/** Save results. Storage can be unavailable, so failures are ignored. */
function saveProgress(progress: Progress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* Progress still works for this visit. */
  }
}

/** Saved results start expanded; every other card starts fresh. */
function cardsFor(progress: Progress): Record<string, CardState> {
  const cards: Record<string, CardState> = {};
  for (const experiment of EXPERIMENTS) {
    cards[experiment.id] = { choice: null, revealed: progress[experiment.id] !== undefined };
  }
  return cards;
}

function loadState(): TrackerState {
  const progress = loadProgress();
  return { progress, cards: cardsFor(progress) };
}

export function GuidedExperiments({ onLoad }: GuidedExperimentsProps) {
  const [state, setState] = useState<TrackerState>(loadState);

  const recordChoice = useCallback((id: string, choice: number) => {
    setState((current) => ({
      ...current,
      cards: { ...current.cards, [id]: { choice, revealed: false } },
    }));
  }, []);

  const reveal = useCallback(
    (id: string) => {
      const experiment = EXPERIMENTS.find((item) => item.id === id);
      const card = state.cards[id];
      if (!experiment || !card || card.choice === null) return;
      const outcome: Outcome = card.choice === experiment.prediction.correct ? 'right' : 'wrong';
      const nextProgress: Progress =
        state.progress[id] === outcome ? state.progress : { ...state.progress, [id]: outcome };
      if (nextProgress !== state.progress) saveProgress(nextProgress);
      setState({
        progress: nextProgress,
        cards: { ...state.cards, [id]: { ...card, revealed: true } },
      });
    },
    [state],
  );

  const resetProgress = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* Nothing to clear. */
    }
    setState({ progress: {}, cards: cardsFor({}) });
  }, []);

  const { progress, cards } = state;
  const revealed = EXPERIMENTS.filter((experiment) => progress[experiment.id]).length;
  const correct = EXPERIMENTS.filter((experiment) => progress[experiment.id] === 'right').length;

  return (
    <>
      <div className="experiment-progress">
        <div className="experiment-progress__info">
          <span className="experiment-progress__label">Experiment tracker</span>
          <strong className="experiment-progress__value">
            {revealed} of {EXPERIMENTS.length} revealed
            {revealed > 0 ? ` · ${correct} correct` : ''}
          </strong>
        </div>
        <div
          className="experiment-progress__dots"
          role="img"
          aria-label={`${revealed} of ${EXPERIMENTS.length} experiment results revealed, ${correct} correct`}
        >
          {EXPERIMENTS.map((experiment, index) => {
            const outcome = progress[experiment.id];
            return (
              <span
                key={experiment.id}
                className={`experiment-progress__dot${outcome ? ' is-done' : ''}${
                  outcome === 'wrong' ? ' is-missed' : ''
                }`}
                title={`Experiment ${index + 1}: ${
                  outcome === 'right'
                    ? 'correct'
                    : outcome === 'wrong'
                      ? 'revealed, prediction missed'
                      : 'not revealed yet'
                }`}
              />
            );
          })}
        </div>
        {revealed > 0 ? (
          <button type="button" className="experiment-progress__reset" onClick={resetProgress}>
            Reset progress
          </button>
        ) : null}
      </div>

      <div className="experiments experiments--inertia">
        {EXPERIMENTS.map((experiment, index) => {
          const card = cards[experiment.id] ?? { choice: null, revealed: false };
          return (
            <ExperimentCard
              key={experiment.id}
              experiment={experiment}
              index={index}
              choice={card.choice}
              revealed={card.revealed}
              storedOutcome={progress[experiment.id]}
              onChoose={(choice) => recordChoice(experiment.id, choice)}
              onReveal={() => reveal(experiment.id)}
              onLoad={onLoad}
            />
          );
        })}
      </div>
    </>
  );
}

interface ExperimentCardProps {
  experiment: InertiaExperiment;
  index: number;
  choice: number | null;
  revealed: boolean;
  storedOutcome?: Outcome;
  onChoose: (choice: number) => void;
  onReveal: () => void;
  onLoad: (config: InertiaSimConfig) => void;
}

function ExperimentCard({
  experiment,
  index,
  choice,
  revealed,
  storedOutcome,
  onChoose,
  onReveal,
  onLoad,
}: ExperimentCardProps) {
  const localOutcome: Outcome | null =
    choice === null ? null : choice === experiment.prediction.correct ? 'right' : 'wrong';
  const shownOutcome = localOutcome ?? storedOutcome ?? null;
  const showBadge = storedOutcome !== undefined && (revealed || choice === null);

  return (
    <article className="experiment" aria-labelledby={`${experiment.id}-title`}>
      <header className="experiment__head">
        <p className="experiment__index">
          Experiment {String(index + 1).padStart(2, '0')}
          {showBadge ? (
            <span
              className={`experiment__done${storedOutcome === 'right' ? '' : ' is-missed'}`}
              title={
                storedOutcome === 'right'
                  ? 'Result revealed with a correct prediction'
                  : 'Result revealed; the prediction missed'
              }
            >
              {storedOutcome === 'right' ? '✓ Correct' : '✓ Revealed'}
            </span>
          ) : null}
        </p>
        <h3 className="experiment__title" id={`${experiment.id}-title`}>
          {experiment.title}
        </h3>
        <p className="experiment__question">{experiment.question}</p>
      </header>

      <div className="experiment__prediction">
        <h4>
          <span className="prediction-mark" aria-hidden="true">
            ?
          </span>
          {experiment.prediction.prompt}
        </h4>
        <div
          className="prediction-options"
          role="group"
          aria-label={`Prediction for: ${experiment.title}`}
        >
          {experiment.prediction.options.map((option, optionIndex) => (
            <button
              key={option}
              type="button"
              className={`prediction-option${choice === optionIndex ? ' is-selected' : ''}`}
              aria-pressed={choice === optionIndex}
              onClick={() => onChoose(optionIndex)}
            >
              <span className="prediction-option__mark" aria-hidden="true" />
              {option}
            </button>
          ))}
        </div>
        {choice !== null ? (
          <p className="prediction-note">
            {revealed
              ? 'Prediction compared below. Pick another option to try again.'
              : 'Prediction saved. Run the setup, then reveal the result to compare.'}
          </p>
        ) : null}
      </div>

      <div className="experiment__block">
        <h4>How to run it</h4>
        <ol className="experiment__steps">
          {experiment.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      {revealed && shownOutcome ? (
        <div className="experiment__result">
          <p className={`prediction-verdict${shownOutcome === 'right' ? ' is-right' : ''}`}>
            {shownOutcome === 'right'
              ? 'Your prediction matches the result.'
              : 'Not quite. The result below shows why.'}
          </p>
          <div className="experiment__block">
            <h4>What you should observe</h4>
            <p>{experiment.observe}</p>
          </div>
          <div className="experiment__block experiment__block--explain">
            <h4>Why it happens</h4>
            <p>{experiment.explanation}</p>
          </div>
        </div>
      ) : (
        <div className="experiment__reveal">
          <Button
            variant="ghost"
            disabled={choice === null}
            onClick={onReveal}
            ariaLabel={`Reveal the result of: ${experiment.title}`}
          >
            Reveal result
          </Button>
          <span className="experiment__reveal-hint">
            {choice === null
              ? 'Choose a prediction first to unlock the result.'
              : 'Reveal the observation and explanation.'}
          </span>
        </div>
      )}

      <footer className="experiment__actions">
        {experiment.actions.map((action, actionIndex) => (
          <div className="experiment__action" key={action.label}>
            <Button
              variant={actionIndex === 0 ? 'primary' : 'secondary'}
              onClick={() => onLoad(action.config)}
            >
              {action.label}
            </Button>
          </div>
        ))}
        <p className="experiment__action-note">Loads the setup into the simulator above.</p>
      </footer>
    </article>
  );
}
