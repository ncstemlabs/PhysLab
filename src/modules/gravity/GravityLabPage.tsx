import { useCallback, useState } from 'react';
import { LabHeader, LabSectionNav } from '../../components/lab/LabChrome';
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
] as const;

const HEADER_FACTS = [
  { label: 'Model', value: 'Ideal free fall' },
  { label: 'Field', value: 'Uniform g' },
  { label: 'Experiments', value: '03' },
] as const;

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
      <LabHeader
        module="01"
        title="Gravity Lab"
        lead="Gravity gives every object weight, and in free fall it gives every object the same acceleration. Set the field, release two objects, and check the numbers against the equations."
        chips={['Analytic kinematics', 'No air resistance', 'Measured in SI units']}
        facts={HEADER_FACTS}
      />

      <LabSectionNav
        label="Gravity Lab sections"
        sections={SECTION_LINKS}
        meta="Ideal free fall · no air resistance"
      />

      <section className="lab-section" id="understand" aria-labelledby="understand-title">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Understand the concept"
            title="Understanding Gravity"
            id="understand-title"
            description="A short explanation of the force, the acceleration and the equations the simulator uses."
          />
          <div className="concept-brief">
            <div className="concept-brief__lead">
              <span className="concept-brief__label">Key idea</span>
              <p>
                In ideal free fall, gravity gives every object the same acceleration{' '}
                <strong>g</strong>. Mass changes weight, not falling time.
              </p>
            </div>
            <div className="concept-brief__formulas" aria-label="Key equations">
              <span>F = mg</span>
              <span>v = u + gt</span>
              <span>s = ut + ½gt²</span>
            </div>
          </div>
          <details className="understand-disclosure">
            <summary>
              <span className="understand-disclosure__title">Read the full explanation</span>
              <span className="understand-disclosure__meta">3 topics · 3 equation cards</span>
            </summary>
            <div className="understand-disclosure__body">
              <UnderstandingGravity />
            </div>
          </details>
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
