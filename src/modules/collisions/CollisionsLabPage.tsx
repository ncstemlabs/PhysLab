import { useCallback, useState } from 'react';
import { LabHeader, LabSectionNav } from '../../components/lab/LabChrome';
import { SectionHeading } from '../../components/ui/Surfaces';
import { scrollToId } from '../../lib/scroll';
import { GuidedExperiments } from './experiments/GuidedExperiments';
import { DEFAULT_CONFIG, type CollisionSimConfig } from './simulator/config';
import { CollisionSimulator } from './simulator/CollisionSimulator';
import { UnderstandingCollisions } from './UnderstandingCollisions';

const SECTION_LINKS = [
  { id: 'understand', label: 'Understand' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'experiments', label: 'Experiments' },
] as const;

const HEADER_FACTS = [
  { label: 'Model', value: '1D · frictionless' },
  { label: 'Conserved', value: 'Momentum p = mv' },
  { label: 'Experiments', value: '05' },
] as const;

export function CollisionsLabPage() {
  const [config, setConfig] = useState<CollisionSimConfig>(DEFAULT_CONFIG);
  const [resetSignal, setResetSignal] = useState(0);
  const [runSignal, setRunSignal] = useState(0);

  const updateConfig = useCallback((patch: Partial<CollisionSimConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  const loadConfig = useCallback((next: CollisionSimConfig) => {
    setConfig(next);
    setResetSignal((value) => value + 1);
    setRunSignal((value) => value + 1);
    scrollToId('simulator');
  }, []);

  return (
    <div className="lab">
      <LabHeader
        module="04"
        title="Collisions Lab"
        lead="When two objects meet, forces act for a moment and both speeds change. Set the masses, velocities and collision type, then watch momentum and kinetic energy before and after the impact."
        chips={['Momentum p = mv', 'Elastic + inelastic', 'Impact markers', 'SI units']}
        facts={HEADER_FACTS}
      />

      <LabSectionNav
        label="Collisions Lab sections"
        sections={SECTION_LINKS}
        meta="m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂"
      />

      <section className="lab-section" id="understand" aria-labelledby="understand-title">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Understand the concept"
            title="Understanding Collisions"
            id="understand-title"
            description="What momentum is, how a collision shares it, and how elastic and inelastic impacts differ."
          />

          <div className="law-card law-card--brief">
            <span className="law-card__label">Conservation of momentum</span>
            <blockquote>
              In an isolated system, the total momentum before a collision equals the total momentum
              after it.
            </blockquote>
            <p>
              During a collision the two objects push on each other with equal and opposite forces.
              Momentum is conserved in every collision on this track; kinetic energy is conserved
              only when the collision is elastic.
            </p>
            <div className="concept-brief__formulas" aria-label="Key equations">
              <span>p = mv</span>
              <span>m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂</span>
              <span>e = (v₂ − v₁) / (u₁ − u₂)</span>
            </div>
          </div>

          <div className="collision-intro">
            <article className="collision-card collision-card--momentum">
              <span className="collision-card__tag">What is momentum?</span>
              <h3>How much motion an object has</h3>
              <p>
                Momentum is mass times velocity: <strong>p = mv</strong>. It is measured in{' '}
                <strong>kg·m/s</strong>. Momentum has direction, so the sign of the velocity matters:
                positive moves right, negative moves left.
              </p>
              <p>
                A 2 kg object moving at 3 m/s to the right has p = +6 kg·m/s. The same object moving
                left at 3 m/s has p = −6 kg·m/s.
              </p>
              <p className="collision-card__eq">p = m v</p>
            </article>

            <article className="collision-card collision-card--collision">
              <span className="collision-card__tag">What happens during a collision?</span>
              <h3>Total momentum stays the same</h3>
              <p>
                When two objects collide, they exert forces on one another for the same short time.
                In an isolated system with no net outside force, the total momentum before the
                collision equals the total momentum after it.
              </p>
              <p>
                <strong>u₁ and u₂</strong> are the initial velocities before the collision.{' '}
                <strong>v₁ and v₂</strong> are the final velocities after it.
              </p>
              <p className="collision-card__eq">m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂</p>
            </article>

            <article className="collision-card collision-card--types">
              <span className="collision-card__tag">Elastic vs inelastic</span>
              <h3>What happens to kinetic energy?</h3>
              <ul className="collision-card__list">
                <li>
                  <strong>Elastic (e = 1):</strong> momentum and kinetic energy are both conserved.
                  The objects bounce apart.
                </li>
                <li>
                  <strong>Inelastic (0 &lt; e &lt; 1):</strong> momentum is conserved, some kinetic
                  energy becomes heat, sound or deformation, and the objects separate.
                </li>
                <li>
                  <strong>Perfectly inelastic (e = 0):</strong> the objects stick together and share
                  one final velocity. Momentum is conserved; kinetic energy drops the most.
                </li>
              </ul>
              <p className="collision-card__eq">e = (v₂ − v₁) / (u₁ − u₂)</p>
            </article>
          </div>

          <details className="understand-disclosure">
            <summary>
              <span className="understand-disclosure__title">Read the full explanation</span>
              <span className="understand-disclosure__meta">5 topics · 6 equation cards</span>
            </summary>
            <div className="understand-disclosure__body">
              <UnderstandingCollisions />
            </div>
          </details>
        </div>
      </section>

      <section className="lab-section" id="simulator" aria-labelledby="simulator-title">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Interactive simulator"
            title="Collision track"
            id="simulator-title"
            description="Two objects, one track. Set each mass, velocity, position, shape and colour, pick a collision type, then follow the momentum and kinetic energy before and after contact."
          />
          <CollisionSimulator
            config={config}
            onChange={updateConfig}
            onScenario={loadConfig}
            resetSignal={resetSignal}
            runSignal={runSignal}
          />
        </div>
      </section>

      <section className="lab-section" id="experiments" aria-labelledby="experiments-title">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Guided experiments"
            title="Test Momentum and Energy"
            id="experiments-title"
            description="Five experiments. Load each setup into the simulator, record your readings in the results table, then open the expected observations to check yourself."
          />
          <GuidedExperiments onLoad={loadConfig} />
        </div>
      </section>
    </div>
  );
}
