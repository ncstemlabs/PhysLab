import { useCallback, useState } from 'react';
import { LabHeader, LabSectionNav } from '../../components/lab/LabChrome';
import { SectionHeading } from '../../components/ui/Surfaces';
import { scrollToId } from '../../lib/scroll';
import { GuidedExperiments } from './experiments/GuidedExperiments';
import { DEFAULT_CONFIG, type FrictionSimConfig } from './simulator/config';
import { FrictionSimulator } from './simulator/FrictionSimulator';
import { SurfaceComparison } from './SurfaceComparison';
import { UnderstandingFriction } from './UnderstandingFriction';

const SECTION_LINKS = [
  { id: 'understand', label: 'Understand' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'comparison', label: 'Compare surfaces' },
  { id: 'experiments', label: 'Experiments' },
] as const;

const HEADER_FACTS = [
  { label: 'Model', value: 'Horizontal + incline' },
  { label: 'Gravity', value: 'g = 9.81 m/s²' },
  { label: 'Experiments', value: '05' },
] as const;

export function FrictionLabPage() {
  const [config, setConfig] = useState<FrictionSimConfig>(DEFAULT_CONFIG);
  const [resetSignal, setResetSignal] = useState(0);
  const [runSignal, setRunSignal] = useState(0);

  const updateConfig = useCallback((patch: Partial<FrictionSimConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  const loadConfig = useCallback((next: FrictionSimConfig) => {
    setConfig(next);
    setResetSignal((value) => value + 1);
    setRunSignal((value) => value + 1);
    scrollToId('simulator');
  }, []);

  return (
    <div className="lab">
      <LabHeader
        module="05"
        title="Friction Lab"
        lead="Friction resists sliding. Change the mass, push, surface and slope angle, watch static friction give way to kinetic friction, and see every force as an arrow."
        chips={['Static → kinetic', 'Inclined plane', 'Force vectors', 'SI units']}
        facts={HEADER_FACTS}
      />

      <LabSectionNav
        label="Friction Lab sections"
        sections={SECTION_LINKS}
        meta="fₛ(max) = μₛN · fₖ = μₖN"
      />

      <section className="lab-section" id="understand" aria-labelledby="understand-title">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Understand the concept"
            title="Understanding Friction"
            id="understand-title"
            description="What static and kinetic friction are, where the normal force comes from, and how surfaces and slopes change the balance."
          />

          <div className="law-card law-card--brief">
            <span className="law-card__label">Friction</span>
            <blockquote>
              Friction is a force along a contact that opposes sliding, or the tendency of two
              surfaces to slide against each other.
            </blockquote>
            <p>
              Static friction adjusts to hold an object up to a limit. Once sliding starts,
              kinetic friction acts opposite the motion. Both grow with the normal force and
              depend on the pair of contacting materials.
            </p>
            <div className="concept-brief__formulas" aria-label="Key equations">
              <span>fₛ ≤ μₛN</span>
              <span>fₛ(max) = μₛN</span>
              <span>fₖ = μₖN</span>
            </div>
          </div>

          <div className="friction-intro">
            <article className="friction-card friction-card--static">
              <span className="friction-card__tag">Static friction</span>
              <h3>Holds until the push passes its limit</h3>
              <p>
                Static friction prevents an object from starting to slide. It adjusts to match the
                applied force, so the block stays at rest while the push is small enough.
              </p>
              <div className="friction-card__eqs">
                <span>fₛ ≤ μₛN</span>
                <span>fₛ(max) = μₛN</span>
              </div>
            </article>

            <article className="friction-card friction-card--kinetic">
              <span className="friction-card__tag">Kinetic friction</span>
              <h3>Acts while the surfaces slide</h3>
              <p>
                Kinetic friction acts when two surfaces slide against each other. It points
                opposite the sliding velocity and is commonly lower than maximum static friction.
              </p>
              <div className="friction-card__eqs">
                <span>fₖ = μₖN</span>
              </div>
            </article>

            <article className="friction-card friction-card--normal">
              <span className="friction-card__tag">Normal force</span>
              <h3>The surface pushes back perpendicular to itself</h3>
              <p>
                On a horizontal surface with no other vertical forces, N = mg. On an incline, N =
                mg cos θ. The normal force sets how strongly the surfaces press together.
              </p>
              <div className="friction-card__eqs">
                <span>N = m g</span>
                <span>N = m g cos θ</span>
              </div>
            </article>

            <article className="friction-card friction-card--coefficients">
              <span className="friction-card__tag">Coefficients</span>
              <h3>How rough a pair of surfaces is</h3>
              <p>
                μs is the coefficient of static friction. μk is the coefficient of kinetic
                friction. Both have no units and depend on the pair of materials, not on mass.
                Usually μs ≥ μk.
              </p>
              <div className="friction-card__eqs">
                <span>μₛ = static</span>
                <span>μₖ = kinetic</span>
              </div>
            </article>
          </div>

          <details className="understand-disclosure">
            <summary>
              <span className="understand-disclosure__title">Read the full explanation</span>
              <span className="understand-disclosure__meta">7 topics · 8 equation cards</span>
            </summary>
            <div className="understand-disclosure__body">
              <UnderstandingFriction />
            </div>
          </details>
        </div>
      </section>

      <section className="lab-section" id="simulator" aria-labelledby="simulator-title">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Interactive simulator"
            title="Friction Simulator"
            id="simulator-title"
            description="A block on a horizontal surface or an incline. Set mass, push, surface and slope angle. The block holds while static friction can balance the forces, then slides when the push passes the static limit."
          />
          <FrictionSimulator
            config={config}
            onChange={updateConfig}
            onScenario={loadConfig}
            resetSignal={resetSignal}
            runSignal={runSignal}
          />
        </div>
      </section>

      <section className="lab-section" id="comparison" aria-labelledby="comparison-title">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Compare surfaces"
            title="Surface Comparison"
            id="comparison-title"
            description="The same block and the same push on different materials. Compare coefficients, maximum static friction, acceleration and whether the block moves."
          />
          <SurfaceComparison />
        </div>
      </section>

      <section className="lab-section" id="experiments" aria-labelledby="experiments-title">
        <div className="container">
          <SectionHeading
            index="04"
            eyebrow="Guided experiments"
            title="Test Friction"
            id="experiments-title"
            description="Five experiments. Load each setup into the simulator, record your readings in the results table, then open the expected observations to check yourself."
          />
          <GuidedExperiments onLoad={loadConfig} />
        </div>
      </section>
    </div>
  );
}
