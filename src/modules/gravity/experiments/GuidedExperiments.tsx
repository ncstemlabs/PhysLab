import { Button } from '../../../components/ui/Controls';
import { formatNumber } from '../../../lib/format';
import type { GravitySimConfig } from '../simulator/config';
import { EXPERIMENTS, predictedTimes } from './experiments';

interface GuidedExperimentsProps {
  onLoad: (config: GravitySimConfig) => void;
}

export function GuidedExperiments({ onLoad }: GuidedExperimentsProps) {
  return (
    <div className="experiments">
      {EXPERIMENTS.map((experiment, index) => (
        <article className="experiment" key={experiment.id} aria-labelledby={`${experiment.id}-title`}>
          <header className="experiment__head">
            <p className="experiment__index">
              Experiment {String(index + 1).padStart(2, '0')}
            </p>
            <h3 className="experiment__title" id={`${experiment.id}-title`}>
              {experiment.title}
            </h3>
            <p className="experiment__question">{experiment.question}</p>
          </header>

          <ol className="experiment__steps">
            {experiment.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <div className="experiment__block">
            <h4>What to observe</h4>
            <p>{experiment.observe}</p>
          </div>

          <div className="experiment__block experiment__block--explain">
            <h4>Why it happens</h4>
            <p>{experiment.explanation}</p>
          </div>

          <footer className="experiment__actions">
            {experiment.actions.map((action, actionIndex) => {
              const times = predictedTimes(action.config);
              const showLabels = times.length > 1;
              const prediction = times
                .map(({ label, time }) => {
                  const value = `${formatNumber(time, 2)} s`;
                  return showLabels ? `${label}: ${value}` : value;
                })
                .join(' · ');

              return (
                <div className="experiment__action" key={action.label}>
                  <Button
                    variant={actionIndex === 0 ? 'primary' : 'secondary'}
                    onClick={() => onLoad(action.config)}
                  >
                    {action.label}
                  </Button>
                  <span className="experiment__prediction">
                    Predicted ground time <strong>{prediction}</strong>
                  </span>
                </div>
              );
            })}
          </footer>
        </article>
      ))}
    </div>
  );
}
