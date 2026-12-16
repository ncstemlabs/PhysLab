import type { CSSProperties } from 'react';
import type { Concept } from '../data/concepts';
import { ConceptGlyph } from './ConceptGlyph';
import { Badge } from './ui/Surfaces';

interface ConceptCardProps {
  concept: Concept;
  index: number;
}

export function ConceptCard({ concept, index }: ConceptCardProps) {
  const style = {
    '--concept-accent': concept.accent,
    '--i': index,
  } as CSSProperties;

  return (
    <article
      className={`concept-card concept-card--${concept.path ? 'available' : 'planned'}`}
      style={style}
    >
      <div className="concept-card__visual">
        <span className="concept-card__index">{String(index + 1).padStart(2, '0')}</span>
        <ConceptGlyph id={concept.glyph} />
      </div>
      <div className="concept-card__body">
        <div className="concept-card__head">
          <h3 className="concept-card__title">{concept.name}</h3>
          {concept.path ? <Badge tone="live">Live</Badge> : <Badge>Coming soon</Badge>}
        </div>
        <p className="concept-card__tagline">{concept.tagline}</p>
        <p className="concept-card__description">{concept.description}</p>
        {concept.path ? (
          <a
            className="concept-card__cta"
            href={`#${concept.path}`}
            aria-label={`Open ${concept.name} Lab`}
          >
            Open lab
            <span aria-hidden="true">→</span>
          </a>
        ) : (
          <span className="concept-card__soon">In development</span>
        )}
      </div>
    </article>
  );
}
