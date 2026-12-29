import { useCallback, useState } from 'react';
import { LabHeader, LabSectionNav } from '../../components/lab/LabChrome';
import { SectionHeading } from '../../components/ui/Surfaces';
import { scrollToId } from '../../lib/scroll';
import { ComponentDiagram } from './ComponentDiagram';
import { GuidedExperiments } from './experiments/GuidedExperiments';
import { DEFAULT_CONFIG, type ProjectileSimConfig } from './simulator/config';
import { ProjectileSimulator } from './simulator/ProjectileSimulator';
import { UnderstandingProjectile } from './UnderstandingProjectile';

const SECTION_LINKS = [
  { id: 'understand', label: 'Understand' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'experiments', label: 'Experiments' },
] as const;

const HEADER_FACTS = [
  { label: 'Model', value: 'Ideal + quadratic drag' },
  { label: 'Axes', value: 'Independent x and y' },
  { label: 'Experiments', value: '05' },
] as const;

export function ProjectileLabPage() {
  const [config, setConfig] = useState<ProjectileSimConfig>(DEFAULT_CONFIG);
  const [resetSignal, setResetSignal] = useState(0);

  const updateConfig = useCallback((patch: Partial<ProjectileSimConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  const loadConfig = useCallback((next: ProjectileSimConfig) => {
    setConfig(next);
    setResetSignal((value) => value + 1);
    scrollToId('simulator');
  }, []);

  return (
    <div className="lab">
      <LabHeader
        module="03"
        title="Projectile Lab"
        lead="A launched object moves sideways and falls at the same time. Set the speed, angle, height and gravity, then watch steady horizontal motion and accelerating vertical motion build one parabolic path."
        chips={['Two independent axes', 'Ideal + RK4 drag', 'Live vectors', 'SI units']}
        facts={HEADER_FACTS}
      />

      <LabSectionNav
        label="Projectile Lab sections"
        sections={SECTION_LINKS}
        meta="vx = v₀ cos θ · vy = v₀ sin θ − g t"
      />

      <section className="lab-section" id="understand" aria-labelledby="understand-title">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Understand the concept"
            title="Understanding Projectile Motion"
            id="understand-title"
            description="A projectile combines steady horizontal motion with accelerating vertical motion. See how the two independent parts build one parabolic path."
          />

          <div className="concept-brief">
            <div className="concept-brief__lead">
              <span className="concept-brief__label">Key idea</span>
              <p>
                Launch an object and ignore air resistance: its <strong>horizontal</strong> motion
                and <strong>vertical</strong> motion are independent. Horizontal velocity stays
                constant, while gravity steadily changes the vertical velocity.
              </p>
            </div>
            <div className="concept-brief__formulas" aria-label="Key equations">
              <span>vx = v₀ cos θ</span>
              <span>vy = v₀ sin θ − g t</span>
              <span>y = h₀ + v₀ sin θ · t − ½ g t²</span>
            </div>
          </div>

          <div className="projectile-intro">
            <figure className="projectile-diagram">
              <div className="projectile-diagram__head">
                <span>Fig. 01 · Velocity components along the path</span>
                <span>Ideal path · no drag</span>
              </div>
              <div
                className="projectile-diagram__scroll"
                tabIndex={0}
                role="group"
                aria-label="Velocity component diagram. On a narrow screen, scroll sideways to see the full diagram."
              >
                <ComponentDiagram />
              </div>
              <p className="projectile-diagram__hint" aria-hidden="true">
                Scroll sideways inside the diagram to see all of it.
              </p>
              <figcaption>
                At every point the velocity is the vector sum of vx (constant) and vy (changed by
                gravity). At the highest point vy is zero and only vx remains.
              </figcaption>
            </figure>

            <div className="motion-cards">
              <article className="motion-card motion-card--horizontal">
                <span className="motion-card__tag">Horizontal motion</span>
                <ul>
                  <li>The projectile moves sideways along the x axis.</li>
                  <li>
                    Without air resistance, the horizontal velocity stays constant:{' '}
                    <strong>vx = v₀ cos θ</strong>.
                  </li>
                  <li>
                    Horizontal acceleration is zero: <strong>ax = 0</strong>.
                  </li>
                </ul>
                <p className="motion-card__eq">x = vx · t</p>
              </article>

              <article className="motion-card motion-card--vertical">
                <span className="motion-card__tag">Vertical motion</span>
                <ul>
                  <li>
                    Gravity constantly accelerates the projectile downward at <strong>g</strong>.
                  </li>
                  <li>Launched at an upward angle, it first moves upward.</li>
                  <li>
                    Its vertical velocity decreases to zero at the highest point, then it accelerates
                    downward.
                  </li>
                </ul>
                <p className="motion-card__eq">vy = v₀ sin θ − g · t</p>
              </article>

              <p className="motion-combine">
                <span className="motion-combine__mark" aria-hidden="true">
                  +
                </span>
                <span>
                  <strong>Combine the two independent components</strong> and the trajectory is a{' '}
                  <strong>parabola</strong>. x grows evenly with time while y rises, turns and falls
                  faster and faster.
                </span>
              </p>
            </div>
          </div>

          <details className="understand-disclosure">
            <summary>
              <span className="understand-disclosure__title">Read the full explanation</span>
              <span className="understand-disclosure__meta">5 topics · 5 equation cards</span>
            </summary>
            <div className="understand-disclosure__body">
              <UnderstandingProjectile />
            </div>
          </details>
        </div>
      </section>

      <section className="lab-section" id="simulator" aria-labelledby="simulator-title">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Interactive simulator"
            title="Projectile launcher"
            id="simulator-title"
            description="Set the launch speed, angle, height and gravity. The path, vectors, live readings and landing totals all come from one trajectory model."
          />
          <ProjectileSimulator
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
            title="Test Projectile Motion"
            id="experiments-title"
            description="Five experiments. Each one loads real setups into the simulator, so you can test each question, compare the readings and record what you observe."
          />
          <GuidedExperiments onLoad={loadConfig} />
        </div>
      </section>
    </div>
  );
}
