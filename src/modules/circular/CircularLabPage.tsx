import { useCallback, useState } from 'react';
import { LabHeader, LabSectionNav } from '../../components/lab/LabChrome';
import { SectionHeading } from '../../components/ui/Surfaces';
import { scrollToId } from '../../lib/scroll';
import { CircularComparison } from './CircularComparison';
import { CircularIntro } from './CircularIntro';
import { CircularModes } from './CircularModes';
import { GuidedExperiments } from './experiments/GuidedExperiments';
import {
  DEFAULT_CONFIG,
  normalizeSimConfig,
  type CircularSimConfig,
} from './simulator/config';
import { CircularSimulator } from './simulator/CircularSimulator';
import { UnderstandingCircular } from './UnderstandingCircular';

const SECTION_LINKS = [
  { id: 'understand', label: 'Understand' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'modes', label: 'Motion types' },
  { id: 'comparison', label: 'Compare' },
  { id: 'experiments', label: 'Experiments' },
] as const;

const HEADER_FACTS = [
  { label: 'Model', value: 'Particle on a circular path' },
  { label: 'Ranges', value: '0.1–20 kg · 0.2–20 m · 0.1–30 m/s' },
  { label: 'Experiments', value: '06' },
] as const;

export function CircularLabPage() {
  const [config, setConfig] = useState<CircularSimConfig>(DEFAULT_CONFIG);
  const [resetSignal, setResetSignal] = useState(0);
  const [runSignal, setRunSignal] = useState(0);

  const updateConfig = useCallback((patch: Partial<CircularSimConfig>) => {
    setConfig((current) => normalizeSimConfig({ ...current, ...patch }));
  }, []);

  const loadConfig = useCallback((next: CircularSimConfig) => {
    setConfig(normalizeSimConfig(next));
    setResetSignal((value) => value + 1);
    setRunSignal((value) => value + 1);
    scrollToId('simulator');
  }, []);

  return (
    <div className="lab circular-lab">
      <LabHeader
        module="07"
        title="Circular Motion Lab"
        lead="Explore motion around a circular path. Set mass, radius and tangential speed or angular velocity, watch the velocity and inward force vectors turn with the object, switch between uniform and non-uniform motion, compare two scenarios and test six guided experiments."
        chips={[
          'Angular & tangential motion',
          'Centripetal acceleration and force',
          'Vector trails and four graphs',
          'Uniform vs. non-uniform',
          'Comparison mode',
          'SI units',
        ]}
        facts={HEADER_FACTS}
      />

      <LabSectionNav
        label="Circular Motion Lab sections"
        sections={SECTION_LINKS}
        meta="v = rω · a_c = v²/r = rω² · F_c = m a_c"
      />

      <section className="lab-section" id="understand" aria-labelledby="understand-title">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Understand the concept"
            title="Understanding Circular Motion"
            id="understand-title"
            description="Angular displacement, angular velocity, period, frequency, tangential speed, centripetal acceleration and centripetal force, with clear examples and the equations that connect them."
          />

          <div className="law-card law-card--brief">
            <span className="law-card__label">Motion around a circle</span>
            <blockquote>
              On a circular path the velocity arrow is always tangent to the circle. Even at
              constant speed that arrow keeps turning, so an inward centripetal acceleration is
              always required.
            </blockquote>
            <p>
              Measure angles in radians from a reference ray: one full turn is 2π rad. Angular
              velocity ω = Δθ/Δt links angle to time, and the radius links angle to distance along
              the path through v = rω. Centripetal acceleration points to the centre with a_c =
              v²/r = rω², and the net inward force that produces it is F_c = m a_c. Centripetal
              force is not a new kind of force: tension, gravity, friction or a normal force
              supplies it. In non-uniform motion a tangential acceleration a_t = dv/dt changes the
              speed while a_c keeps turning the velocity.
            </p>
            <div className="concept-brief__formulas" aria-label="Key equations">
              <span>θ (rad) · 2π rad = 360°</span>
              <span>ω = Δθ / Δt</span>
              <span>T = 2π / |ω| · f = 1 / T</span>
              <span>v = rω</span>
              <span>a_c = v² / r = rω²</span>
              <span>F_c = m a_c = m v² / r</span>
              <span>a_total = √(a_t² + a_c²)</span>
            </div>
          </div>

          <CircularIntro />

          <details className="understand-disclosure">
            <summary>
              <span className="understand-disclosure__title">Read the full explanation</span>
              <span className="understand-disclosure__meta">10 topics · 8 equation cards</span>
            </summary>
            <div className="understand-disclosure__body">
              <UnderstandingCircular />
            </div>
          </details>
        </div>
      </section>

      <section className="lab-section" id="simulator" aria-labelledby="simulator-title">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Interactive simulator"
            title="Circular Motion Simulator"
            description="A top view of the circular track with the moving object, radius line, angular position indicator and live vector arrows. Set the mass, radius and tangential speed or angular velocity, then play, pause, step, reset or replay. The readouts and four synchronised graphs use the same recorded simulation samples as the orbit."
          />
          <CircularSimulator
            config={config}
            onChange={updateConfig}
            onScenario={loadConfig}
            resetSignal={resetSignal}
            runSignal={runSignal}
          />
        </div>
      </section>

      <section className="lab-section" id="modes" aria-labelledby="modes-title">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Two ways to move"
            title="Uniform vs. Non-uniform Circular Motion"
            id="modes-title"
            description="Uniform circular motion keeps the tangential speed and angular velocity constant while the velocity direction turns. Non-uniform circular motion adds a tangential acceleration that changes the speed along the same circular path, while centripetal acceleration keeps changing the direction."
          />
          <CircularModes config={config} onLoad={loadConfig} />
        </div>
      </section>

      <section className="lab-section" id="comparison" aria-labelledby="comparison-title">
        <div className="container">
          <SectionHeading
            index="04"
            eyebrow="Compare two scenarios"
            title="Circular Motion Comparison"
            id="comparison-title"
            description="Run two circular motions side by side with independent mass, radius, tangential speed or angular velocity, and rotation direction. Compare tangential speed, angular velocity, period, frequency, centripetal acceleration and centripetal force using calculated values."
          />
          <CircularComparison
            config={config}
            onLoad={loadConfig}
            onEnableComparison={() => updateConfig({ comparison: true })}
          />
        </div>
      </section>

      <section className="lab-section" id="experiments" aria-labelledby="experiments-title">
        <div className="container">
          <SectionHeading
            index="05"
            eyebrow="Guided experiments"
            title="Test Circular Motion"
            id="experiments-title"
            description="Six experiments. Each one loads real setups into the simulator above, so you can test each question, compare the readings and record what you observe in the results table."
          />
          <GuidedExperiments onLoad={loadConfig} />
        </div>
      </section>
    </div>
  );
}
