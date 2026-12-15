export interface EquationTerm {
  symbol: string;
  meaning: string;
}

interface EquationCardProps {
  tag: string;
  name: string;
  formula: string;
  terms: readonly EquationTerm[];
}

/** Shared equation card, used by every activity. */
export function EquationCard({ tag, name, formula, terms }: EquationCardProps) {
  return (
    <div className="equation-card">
      <div className="equation-card__head">
        <span className="equation-card__tag">{tag}</span>
        <span className="equation-card__name">{name}</span>
      </div>
      <p className="equation-card__formula">{formula}</p>
      <dl className="equation-card__terms">
        {terms.map((term) => (
          <div key={term.symbol}>
            <dt>{term.symbol}</dt>
            <dd>{term.meaning}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
