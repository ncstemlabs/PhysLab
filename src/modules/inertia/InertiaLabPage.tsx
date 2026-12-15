import { useCallback, useState } from 'react';
import { LabHeader, LabSectionNav } from '../../components/lab/LabChrome';
import { SectionHeading } from '../../components/ui/Surfaces';
import { scrollToId } from '../../lib/scroll';
import { GuidedExperiments } from './experiments/GuidedExperiments';
import { DEFAULT_CONFIG, type InertiaSimConfig } from './simulator/config';
import { InertiaSimulator } from './simulator/InertiaSimulator';
import { UnderstandingInertia } from './UnderstandingInertia';

const SECTION_LINKS = [
  { id: 'understand', label: 'Understand' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'experiments', label: 'Experiments' },
] as const;

const HEADER_FACTS = [
  { label: 'Model', value: 'Horizontal track' },
  { label: 'Friction', value: 'f = μN' },
  { label: 'Experiments', value: '04' },
] as const;

export function InertiaLabPage() {
  const [config, setConfig] = useState<InertiaSimConfig>(DEFAULT_CONFIG);
  const [resetSignal, setResetSignal] = useState(0);

  const updateConfig = useCallback((patch: Partial<InertiaSimConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  const loadConfig = useCallback((next: InertiaSimConfig) => {
    setConfig(next);
    setResetSignal((value) => value + 1);
    scrollToId('simulator');
  }, []);

  return (
    <div className="lab">
      <LabHeader
        module="02"
        title="Inertia Lab"
        lead="Objects keep doing what they are already doing until a net force changes their motion. Set the mass, push and friction, then watch Newton's first law play out on a horizontal track."
        chips={["Newton's first law", 'ΣF = ma', 'Friction model', 'SI units']}
        facts={HEADER_FACTS}
      />

      <LabSectionNav
        label="Inertia Lab sections"
        sections={SECTION_LINKS}
        meta="ΣF = ma · friction f = μN"
      />

      <section className="lab-section" id="understand" aria-labelledby="understand-title">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Understand the concept"
            title="Understanding Inertia"
            id="understand-title"
            description="What inertia is, what Newton's first law says, and how the simulator's forces and equations fit together."
          />
          <div className="law-card law-card--brief">
            <span className="law-card__label">Newton&apos;s first law of motion</span>
            <blockquote>
              An object remains at rest or continues moving with constant velocity unless acted
              upon by a net external force.
            </blockquote>
            <p>
              When <strong>ΣF = 0</strong>, acceleration is zero and velocity stays constant.
              Inertia is a property of matter, not a force.
            </p>
            <div className="concept-brief__formulas" aria-label="Key equations">
              <span>ΣF = 0 ⇒ a = 0</span>
              <span>ΣF = ma</span>
              <span>f = μN</span>
            </div>
          </div>
          <details className="understand-disclosure">
            <summary>
              <span className="understand-disclosure__title">Read the full explanation</span>
              <span className="understand-disclosure__meta">5 topics · 5 equation cards</span>
            </summary>
            <div className="understand-disclosure__body">
              <UnderstandingInertia />
            </div>
          </details>
        </div>
      </section>

      <section className="lab-section" id="simulator" aria-labelledby="simulator-title">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Interactive simulator"
            title="Inertia track"
            id="simulator-title"
            description="The cart, the arrows, the readouts and the graphs all read one physics state. Change the force or friction while it runs and watch the motion respond."
          />
          <InertiaSimulator
            config={config}
            onChange={updateConfig}
            onScenario={loadConfig}
            resetSignal={resetSignal}
          />
        </div>
      </section>

      <section className="lab-section" id="experiments" aria-labelledby="experiments-title">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Guided experiments"
            title="Test Newton's First Law"
            id="experiments-title"
            description="Four experiments. Make a prediction first, load the setup, then reveal the result and compare it with what you thought."
          />
          <GuidedExperiments onLoad={loadConfig} />
        </div>
      </section>
    </div>
  );
}
