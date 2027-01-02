import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { CONCEPTS } from '../../data/concepts';
import { currentPath } from '../../lib/router';
import { scrollToId } from '../../lib/scroll';
import { CIRCULAR_EXPERIMENTS } from '../../modules/circular/experiments/experiments';
import { EXPERIMENTS as COLLISIONS_EXPERIMENTS } from '../../modules/collisions/experiments/experiments';
import { EXPERIMENTS as FRICTION_EXPERIMENTS } from '../../modules/friction/experiments/experiments';
import { EXPERIMENTS as GRAVITY_EXPERIMENTS } from '../../modules/gravity/experiments/experiments';
import { EXPERIMENTS as INERTIA_EXPERIMENTS } from '../../modules/inertia/experiments/experiments';
import { EXPERIMENTS as MOTION_EXPERIMENTS } from '../../modules/motion/experiments/experiments';
import { EXPERIMENTS as PROJECTILE_EXPERIMENTS } from '../../modules/projectile/experiments/experiments';

interface NavBarProps {
  path: string;
}

const LAB_LINKS = [
  { path: '/gravity', label: 'Gravity Lab', index: '01', experiments: GRAVITY_EXPERIMENTS.length },
  { path: '/inertia', label: 'Inertia Lab', index: '02', experiments: INERTIA_EXPERIMENTS.length },
  {
    path: '/projectile',
    label: 'Projectile Lab',
    index: '03',
    experiments: PROJECTILE_EXPERIMENTS.length,
  },
  {
    path: '/collisions',
    label: 'Collisions Lab',
    index: '04',
    experiments: COLLISIONS_EXPERIMENTS.length,
  },
  {
    path: '/friction',
    label: 'Friction Lab',
    index: '05',
    experiments: FRICTION_EXPERIMENTS.length,
  },
  {
    path: '/motion',
    label: 'Motion Lab',
    index: '06',
    experiments: MOTION_EXPERIMENTS.length,
  },
  {
    path: '/circular',
    label: 'Circular Motion Lab',
    index: '07',
    experiments: CIRCULAR_EXPERIMENTS.length,
  },
] as const;

/** Lab links with the same tagline and accent colour used by the concept cards. */
const LAB_ITEMS = LAB_LINKS.map((lab) => {
  const concept = CONCEPTS.find((item) => item.path === lab.path);
  return {
    ...lab,
    tagline: concept?.tagline ?? '',
    accent: concept?.accent ?? '#5b9dff',
  };
});

const LAB_COUNT = LAB_ITEMS.length;
const EXPERIMENT_COUNT = LAB_ITEMS.reduce((total, lab) => total + lab.experiments, 0);

export function NavBar({ path }: NavBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [labsOpen, setLabsOpen] = useState(false);
  const labsRef = useRef<HTMLDivElement>(null);
  const labsToggleRef = useRef<HTMLButtonElement>(null);
  const firstLabRef = useRef<HTMLAnchorElement>(null);
  const inLab = LAB_ITEMS.some((lab) => lab.path === path);

  useEffect(() => {
    setMobileOpen(false);
    setLabsOpen(false);
  }, [path]);

  // Close the Labs dropdown when the pointer goes down anywhere outside it.
  useEffect(() => {
    if (!labsOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!labsRef.current?.contains(event.target as Node)) setLabsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [labsOpen]);

  const goToConcepts = () => {
    setMobileOpen(false);
    setLabsOpen(false);
    if (currentPath() === '/') {
      scrollToId('concepts');
    } else {
      window.location.hash = '/';
      scrollToId('concepts');
    }
  };

  const handleLabsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && labsOpen) {
      event.stopPropagation();
      setLabsOpen(false);
      labsToggleRef.current?.focus();
    }
  };

  const handleLabsBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setLabsOpen(false);
    }
  };

  const handleLabsToggleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setLabsOpen(true);
      window.requestAnimationFrame(() => firstLabRef.current?.focus());
    }
  };

  return (
    <header className="nav">
      <div className="nav__inner">
        <a className="brand" href="#/" aria-label="PHYS//LAB home">
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22">
              <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
              <line x1="12" y1="1" x2="12" y2="5" stroke="currentColor" strokeWidth="1.3" />
              <line x1="12" y1="19" x2="12" y2="23" stroke="currentColor" strokeWidth="1.3" />
              <circle cx="12" cy="14.6" r="2.6" fill="currentColor" />
            </svg>
          </span>
          <span className="brand__name">
            PHYS<span className="brand__slashes">//</span>LAB
          </span>
        </a>

        <nav className="nav__links" aria-label="Main navigation">
          <a
            className={`nav__link${path === '/' ? ' is-active' : ''}`}
            href="#/"
            aria-current={path === '/' ? 'page' : undefined}
          >
            Home
          </a>
          <button className="nav__link nav__link--button" type="button" onClick={goToConcepts}>
            Concepts
          </button>

          <div
            className="nav__labs"
            ref={labsRef}
            onKeyDown={handleLabsKeyDown}
            onBlur={handleLabsBlur}
          >
            <button
              ref={labsToggleRef}
              type="button"
              className={`nav__link nav__link--button nav__labs-toggle${inLab ? ' is-active' : ''}`}
              aria-expanded={labsOpen}
              aria-controls="labs-menu"
              onClick={() => setLabsOpen((value) => !value)}
              onKeyDown={handleLabsToggleKeyDown}
            >
              Labs
              <svg
                className="nav__labs-chevron"
                viewBox="0 0 12 12"
                width="11"
                height="11"
                aria-hidden="true"
              >
                <path
                  d="M2.5 4.5 6 8l3.5-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {labsOpen ? (
              <div className="nav__labs-menu" id="labs-menu">
                <ul className="nav__labs-list">
                  {LAB_ITEMS.map((lab, index) => (
                    <li key={lab.path}>
                      <a
                        ref={index === 0 ? firstLabRef : undefined}
                        className={`nav__lab${path === lab.path ? ' is-active' : ''}`}
                        href={`#${lab.path}`}
                        aria-current={path === lab.path ? 'page' : undefined}
                        onClick={() => setLabsOpen(false)}
                      >
                        <span
                          className="nav__lab-dot"
                          style={{ background: lab.accent, boxShadow: `0 0 10px -2px ${lab.accent}` }}
                          aria-hidden="true"
                        />
                        <span className="nav__lab-copy">
                          <span className="nav__lab-head">
                            <span className="nav__lab-name">{lab.label}</span>
                            <span className="nav__lab-index">{lab.index}</span>
                          </span>
                          <span className="nav__lab-tagline">{lab.tagline}</span>
                        </span>
                        <span className="nav__lab-arrow" aria-hidden="true">
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="nav__labs-foot">
                  {LAB_COUNT} labs live · {EXPERIMENT_COUNT} guided experiments
                </p>
              </div>
            ) : null}
          </div>

          <a className="btn btn--primary btn--sm nav__cta" href="#/gravity">
            Start a lab <span aria-hidden="true">→</span>
          </a>
        </nav>

        <button
          className={`nav__toggle${mobileOpen ? ' is-open' : ''}`}
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMobileOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
      </div>

      {mobileOpen ? (
        <nav className="nav__mobile" id="mobile-nav" aria-label="Mobile navigation">
          <a className="nav__mobile-link" href="#/" onClick={() => setMobileOpen(false)}>
            Home
          </a>
          <button className="nav__mobile-link" type="button" onClick={goToConcepts}>
            Concepts
          </button>
          <p className="nav__mobile-label">Labs</p>
          {LAB_ITEMS.map((lab) => (
            <a
              key={lab.path}
              className={`nav__mobile-link nav__mobile-link--lab${path === lab.path ? ' is-active' : ''}`}
              href={`#${lab.path}`}
              onClick={() => setMobileOpen(false)}
              aria-current={path === lab.path ? 'page' : undefined}
            >
              <span
                className="nav__mobile-dot"
                style={{ background: lab.accent, boxShadow: `0 0 10px -2px ${lab.accent}` }}
                aria-hidden="true"
              />
              <span className="nav__mobile-lab-copy">
                <span className="nav__mobile-lab-name">
                  {lab.label}
                  <span className="nav__mobile-lab-index">{lab.index}</span>
                </span>
                <span className="nav__mobile-lab-tagline">
                  {lab.tagline} · {lab.experiments} experiments
                </span>
              </span>
            </a>
          ))}
          <span className="nav__mobile-note">
            {LAB_COUNT} labs are live. More modules are in development.
          </span>
        </nav>
      ) : null}
    </header>
  );
}
