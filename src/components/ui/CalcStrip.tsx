import type { CSSProperties, ReactNode } from 'react';

export interface CalcLine {
  key: string;
  /** Optional tag shown before the equation, for example "Cart A". */
  label?: string;
  /** Accent colour for the label, usually the cart or object colour. */
  color?: string;
  content: ReactNode;
}

interface CalcStripProps {
  title?: string;
  hint?: string;
  lines: readonly CalcLine[];
}

/**
 * Shows the governing equations with the live numbers plugged in, so every
 * readout can be checked against the formula that produced it.
 */
export function CalcStrip({ title = 'Live substitution', hint, lines }: CalcStripProps) {
  return (
    <section className="calc-strip" aria-label={`${title}: equations with live values`}>
      <div className="calc-strip__head">
        <span className="calc-strip__title">{title}</span>
        {hint ? <span className="calc-strip__hint">{hint}</span> : null}
      </div>
      <div className="calc-strip__lines">
        {lines.map((line) => (
          <p className="calc-line" key={line.key}>
            {line.label ? (
              <span
                className="calc-line__label"
                style={{ '--line-color': line.color ?? 'var(--accent)' } as CSSProperties}
              >
                {line.label}
              </span>
            ) : null}
            <span className="calc-line__math">{line.content}</span>
          </p>
        ))}
      </div>
    </section>
  );
}
