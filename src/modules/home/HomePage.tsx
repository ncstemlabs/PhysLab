import { useState } from 'react';
import { ConceptCard } from '../../components/ConceptCard';
import { SectionHeading } from '../../components/ui/Surfaces';
import { CONCEPTS } from '../../data/concepts';
import { scrollToId } from '../../lib/scroll';
import { HeroFigure } from './HeroFigure';

const FILTERS = [
  { id: 'all', label: 'All concepts' },
  { id: 'live', label: 'Live labs' },
  { id: 'soon', label: 'Coming soon' },
] as const;

type FilterId = (typeof FILTERS)[number]['id'];

function matchesFilter(id: FilterId, hasPath: boolean): boolean {
  if (id === 'all') return true;
  return id === 'live' ? hasPath : !hasPath;
}

export function HomePage() {
  const [filter, setFilter] = useState<FilterId>('all');
  const visibleConcepts = CONCEPTS.filter((concept) => matchesFilter(filter, Boolean(concept.path)));

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content">
            <p className="eyebrow">
              <span className="eyebrow__mark" aria-hidden="true" />
              Physics learning and experimentation
            </p>
            <h1 className="hero__title">
              PHYS<span className="hero__slashes">//</span>LAB
            </h1>
            <p className="hero__tagline">Explore the physics behind everything.</p>
            <p className="hero__intro">
              Physics is more than equations and definitions. It&apos;s the science behind how our
              world works. Explore fundamental concepts, experiment with variables, and discover
              the relationships that govern motion, forces, and energy.
            </p>
            <div className="hero__actions">
              <a className="btn btn--secondary btn--hover-primary" href="#/gravity">
                Open Gravity Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/inertia">
                Open Inertia Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/projectile">
                Open Projectile Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/collisions">
                Open Collisions Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/friction">
                Open Friction Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/motion">
                Open Motion Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/circular">
                Open Circular Motion Lab <span aria-hidden="true">→</span>
              </a>
              <button className="btn btn--ghost" type="button" onClick={() => scrollToId('concepts')}>
                Browse concepts
              </button>
            </div>
            <dl className="hero__stats">
              <div>
                <dt>Concepts</dt>
                <dd>08</dd>
              </div>
              <div>
                <dt>Live labs</dt>
                <dd>07</dd>
              </div>
              <div>
                <dt>Guided experiments</dt>
                <dd>34</dd>
              </div>
            </dl>
          </div>
          <HeroFigure />
        </div>
      </section>

      <section className="section section--offer">
        <div className="container">
          <div className="offer">
            <div className="offer__lead">
              <p className="eyebrow">Inside the lab</p>
              <h2>Change a variable. See what happens.</h2>
              <p>
                Every module pairs a short explanation with a working simulation and a structured
                experiment. You set the conditions, the lab computes the motion from established
                equations, and the measurements update as the object moves.
              </p>
            </div>
            <ul className="offer__list">
              <li>
                <span className="offer__index">01</span>
                <h3>Understand</h3>
                <p>Concise explanations of the concept, the equations and the assumptions behind them.</p>
              </li>
              <li>
                <span className="offer__index">02</span>
                <h3>Simulate</h3>
                <p>
                  Live experiments with adjustable gravity, mass, friction, launch angle, air
                  resistance, initial velocity, acceleration, circular motion and collision
                  conditions.
                </p>
              </li>
              <li>
                <span className="offer__index">03</span>
                <h3>Test</h3>
                <p>Guided experiments that turn a formula into a result you can check yourself.</p>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="concepts">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Concept library"
            title="The physics that shapes our world."
            description="Gravity, Inertia, Motion, Projectile Motion, Collisions, Friction and Circular Motion are fully implemented. The Energy module is in development and will open in a later phase."
          />
          <div className="concept-filter" role="group" aria-label="Filter concepts">
            {FILTERS.map((item) => {
              const count = CONCEPTS.filter((concept) =>
                matchesFilter(item.id, Boolean(concept.path)),
              ).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`filter-chip${filter === item.id ? ' is-active' : ''}`}
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                  <span className="filter-chip__count">{String(count).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
          <div className="concept-grid" key={filter}>
            {visibleConcepts.map((concept) => (
              <ConceptCard
                key={concept.id}
                concept={concept}
                index={CONCEPTS.indexOf(concept)}
              />
            ))}
          </div>
          {visibleConcepts.length === 0 ? (
            <p className="concept-empty">No concepts match this filter yet.</p>
          ) : null}
          <p className="concept-note">
            <span className="concept-note__mark" aria-hidden="true" />
            More modules arrive with the same structure: concept, simulator, experiments.
          </p>
        </div>
      </section>

      <section className="section section--cta">
        <div className="container">
          <div className="cta-band">
            <div className="cta-band__text">
              <p className="eyebrow">Seven labs online</p>
              <h2>Seven labs, from formula to motion.</h2>
              <p>
                Release objects in different gravity fields, push a cart along a track, launch a
                projectile at any angle, collide two objects and track momentum and energy, test
                static and kinetic friction on flat ground and slopes, set a starting position,
                velocity and acceleration to read motion from live graphs, or send an object around
                a circular path and see how velocity and inward force keep it turning.
              </p>
            </div>
            <div className="cta-band__actions">
              <a className="btn btn--secondary btn--hover-primary" href="#/gravity">
                Enter Gravity Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/inertia">
                Enter Inertia Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/projectile">
                Enter Projectile Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/collisions">
                Enter Collisions Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/friction">
                Enter Friction Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/motion">
                Enter Motion Lab <span aria-hidden="true">→</span>
              </a>
              <a className="btn btn--secondary" href="#/circular">
                Enter Circular Motion Lab <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
