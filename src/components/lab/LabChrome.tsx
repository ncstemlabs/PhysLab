import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { scrollToId } from '../../lib/scroll';

interface LabHeaderProps {
  module: string;
  title: string;
  lead: string;
  chips: readonly string[];
  facts?: readonly { label: string; value: string }[];
}

/** Shared header for every activity page. */
export function LabHeader({ module, title, lead, chips, facts }: LabHeaderProps) {
  return (
    <header className="lab-header">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="#/">Home</a>
          <span aria-hidden="true">/</span>
          <span>{title}</span>
        </nav>
        <div className="lab-header__grid">
          <div className="lab-header__main">
            <p className="eyebrow">
              <span className="eyebrow__mark" aria-hidden="true" />
              Module {module} · Mechanics
            </p>
            <h1 className="lab-header__title">{title}</h1>
            <p className="lab-header__lead">{lead}</p>
            <ul className="lab-header__chips">
              {chips.map((chip) => (
                <li key={chip}>{chip}</li>
              ))}
            </ul>
          </div>
          {facts ? (
            <aside className="lab-brief" aria-label="Module brief">
              <div className="lab-brief__head">
                <span className="lab-brief__status">
                  <span className="lab-brief__dot" aria-hidden="true" />
                  Live module
                </span>
                <span className="lab-brief__code">PHYS/{module}</span>
              </div>
              <dl className="lab-brief__rows">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          ) : null}
        </div>
      </div>
    </header>
  );
}

interface LabSectionNavProps {
  label: string;
  sections: readonly { id: string; label: string }[];
  meta?: ReactNode;
}

/** Sticky in-page navigation with an active-section marker. */
export function LabSectionNav({ label, sections, meta }: LabSectionNavProps) {
  const [active, setActive] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    const update = () => {
      let current = sections[0]?.id ?? '';
      for (const section of sections) {
        const target = document.getElementById(section.id);
        if (target && target.getBoundingClientRect().top <= 170) current = section.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections]);

  return (
    <div className="lab-bar">
      <div className="container lab-bar__inner">
        <nav className="lab-nav" aria-label={label}>
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`lab-nav__link${active === section.id ? ' is-active' : ''}`}
              aria-current={active === section.id ? 'true' : undefined}
              onClick={() => scrollToId(section.id)}
            >
              {section.label}
            </button>
          ))}
        </nav>
        {meta ? <span className="lab-bar__meta">{meta}</span> : null}
      </div>
    </div>
  );
}
