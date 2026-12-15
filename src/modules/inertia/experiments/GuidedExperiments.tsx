import { useState } from 'react';
import { Button } from '../../../components/ui/Controls';
import type { InertiaSimConfig } from '../simulator/config';
import { EXPERIMENTS, type InertiaExperiment } from './experiments';

interface GuidedExperimentsProps {
  onLoad: (config: InertiaSimConfig) => void;
}

export function GuidedExperiments({ onLoad }: GuidedExperimentsProps) {
  return (
    <div className="experiments experiments--inertia">
      {EXPERIMENTS.map((experiment, index) => (
        <ExperimentCard key={experiment.id} experiment={experiment} index={index} onLoad={onLoad} />
      ))}
    </div>
  );
}

interface ExperimentCardProps {
  experiment: InertiaExperiment;
  index: number;
  onLoad: (config: InertiaSimConfig) => void;
}

function ExperimentCard({ experiment, index, onLoad }: ExperimentCardProps) {
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const choose = (next: number) => {
    setChoice(next);
    setRevealed(false);
  };

  return (
    <article className="experiment" aria-labelledby={`${experiment.id}-title`}>
      <header className="experiment__head">
        <p className="experiment__index">Experiment {String(index + 1).padStart(2, '0')}</p>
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
              onClick={() => choose(optionIndex)}
            >
              <span className="prediction-option__mark" aria-hidden="true" />
              {option}
            </button>
          ))}
        </div>
        {choice !== null ? (
          <p className="prediction-note">
            Prediction saved. Run the setup, then reveal the result to compare.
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

      {revealed ? (
        <div className="experiment__result">
          <p
            className={`prediction-verdict${choice === experiment.prediction.correct ? ' is-right' : ''}`}
          >
            {choice === experiment.prediction.correct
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
            onClick={() => setRevealed(true)}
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
