import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  tone?: 'muted' | 'live';
}

export function Badge({ children, tone = 'muted' }: BadgeProps) {
  const className = tone === 'live' ? 'badge badge--live' : 'badge';
  return <span className={className}>{children}</span>;
}

interface SectionHeadingProps {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
}

export function SectionHeading({ index, eyebrow, title, description, id }: SectionHeadingProps) {
  return (
    <header className="section-heading">
      <p className="eyebrow">
        {index ? <span className="eyebrow__index">{index}</span> : null}
        {eyebrow}
      </p>
      <h2 className="section-heading__title" id={id}>
        {title}
      </h2>
      {description ? <p className="section-heading__description">{description}</p> : null}
    </header>
  );
}
