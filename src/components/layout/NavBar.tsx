import { useEffect, useState } from 'react';
import { currentPath } from '../../lib/router';
import { scrollToId } from '../../lib/scroll';

interface NavBarProps {
  path: string;
}

const LAB_LINKS = [
  { path: '/gravity', label: 'Gravity Lab' },
  { path: '/inertia', label: 'Inertia Lab' },
  { path: '/projectile', label: 'Projectile Lab' },
] as const;

export function NavBar({ path }: NavBarProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  const goToConcepts = () => {
    setOpen(false);
    if (currentPath() === '/') {
      scrollToId('concepts');
    } else {
      window.location.hash = '/';
      scrollToId('concepts');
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
          {LAB_LINKS.map((lab) => (
            <a
              key={lab.path}
              className={`nav__link${path === lab.path ? ' is-active' : ''}`}
              href={`#${lab.path}`}
              aria-current={path === lab.path ? 'page' : undefined}
            >
              {lab.label}
            </a>
          ))}
          <a className="btn btn--primary btn--sm nav__cta" href="#/gravity">
            Start a lab <span aria-hidden="true">→</span>
          </a>
        </nav>

        <button
          className={`nav__toggle${open ? ' is-open' : ''}`}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
      </div>

      {open ? (
        <nav className="nav__mobile" id="mobile-nav" aria-label="Mobile navigation">
          <a className="nav__mobile-link" href="#/" onClick={() => setOpen(false)}>
            Home
          </a>
          <button className="nav__mobile-link" type="button" onClick={goToConcepts}>
            Concepts
          </button>
          {LAB_LINKS.map((lab) => (
            <a
              key={lab.path}
              className={`nav__mobile-link${path === lab.path ? ' is-active' : ''}`}
              href={`#${lab.path}`}
              onClick={() => setOpen(false)}
              aria-current={path === lab.path ? 'page' : undefined}
            >
              {lab.label}
            </a>
          ))}
          <span className="nav__mobile-note">Three labs are live. More modules are in development.</span>
        </nav>
      ) : null}
    </header>
  );
}
