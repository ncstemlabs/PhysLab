import { useCallback, useState } from 'react';
import { SectionHeading } from '../../components/ui/Surfaces';
import { scrollToId } from '../../lib/scroll';
import { GuidedExperiments } from './experiments/GuidedExperiments';
import { DEFAULT_CONFIG, type GravitySimConfig } from './simulator/config';
import { GravitySimulator } from './simulator/GravitySimulator';
import { UnderstandingGravity } from './UnderstandingGravity';

const SECTION_LINKS = [
  { id: 'understand', label: 'Understand' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'experiments', label: 'Experiments' },
];

export function GravityLabPage() {
  const [config, setConfig] = useState<GravitySimConfig>(DEFAULT_CONFIG);
  const [resetSignal, setResetSignal] = useState(0);

  const updateConfig = useCallback((patch: Partial<GravitySimConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  const loadExperiment = useCallback((next: GravitySimConfig) => {
    setConfig(next);
    setResetSignal((value) => value + 1);
    scrollToId('simulator');
  }, []);

  return (
    <div className="lab">
      <header className="lab-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <a href="#/">Home</a>
            <span aria-hidden="true">/</span>
            <span>Gravity Lab</span>
          </nav>
          <p className="eyebrow">
            <span className="eyebrow__mark" aria-hidden="true" />
            Module 01 · Mechanics
          </p>
          <h1 className="lab-header__title">Gravity Lab</h1>
          <p className="lab-header__lead">
            Gravity gives every object weight, and in free fall it gives every object the same
            acceleration. Set the field, release two objects, and check the numbers against the
            equations.
          </p>
          <ul className="lab-header__chips">
            <li>Analytic kinematics</li>
            <li>No air resistance</li>
            <li>Measured in SI units</li>
          </ul>
        </div>
      </header>

      <div className="lab-bar">
        <div className="container lab-bar__inner">
          <nav className="lab-nav" aria-label="Gravity Lab sections">
            {SECTION_LINKS.map((section) => (
              <button
                key={section.id}
                type="button"
                className="lab-nav__link"
                onClick={() => scrollToId(section.id)}
              >
                {section.label}
              </button>
            ))}
          </nav>
          <span className="lab-bar__meta">g = 9.81 m/s² on Earth</span>
        </div>
      </div>

      <section className="lab-section" id="understand" aria-labelledby="understand-title">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Understand the concept"
            title="Understanding Gravity"
            id="understand-title"
            description="A short explanation of the force, the acceleration and the equations the simulator uses."
          />
          <UnderstandingGravity />
        </div>
      </section>

      <section className="lab-section" id="simulator" aria-labelledby="simulator-title">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Interactive simulator"
            title="Free-fall chamber"
            id="simulator-title"
            description="Every reading comes from the same elapsed time that drives the animation: position, velocity and weight follow the equations exactly."
          />
          <GravitySimulator config={config} onChange={updateConfig} resetSignal={resetSignal} />
        </div>
      </section>

      <section className="lab-section" id="experiments" aria-labelledby="experiments-title">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Guided experiments"
            title="Put Your Knowledge to the Test"
            id="experiments-title"
            description="Three experiments. Each one loads a matching setup into the simulator, so you can test the prediction yourself."
          />
          <GuidedExperiments onLoad={loadExperiment} />
        </div>
      </section>
    </div>
  );
}
