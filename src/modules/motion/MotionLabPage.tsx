import { useCallback, useState } from 'react';
import { LabHeader, LabSectionNav } from '../../components/lab/LabChrome';
import { SectionHeading } from '../../components/ui/Surfaces';
import { scrollToId } from '../../lib/scroll';
import { GuidedExperiments } from './experiments/GuidedExperiments';
import { MotionComparison } from './MotionComparison';
import { MotionDiagram } from './MotionDiagram';
import { MotionIntro } from './MotionIntro';
import { DEFAULT_CONFIG, type MotionSimConfig } from './simulator/config';
import { MotionSimulator } from './simulator/MotionSimulator';
import { UnderstandingMotion } from './UnderstandingMotion';

const SECTION_LINKS = [
  { id: 'understand', label: 'Understand' },
  { id: 'simulator', label: 'Simulator' },
  { id: 'diagram', label: 'Motion diagram' },
  { id: 'comparison', label: 'Compare' },
  { id: 'experiments', label: 'Experiments' },
] as const;

const HEADER_FACTS = [
  { label: 'Model', value: 'Constant acceleration' },
  { label: 'Ranges', value: '±50 m · ±20 m/s · ±10 m/s²' },
  { label: 'Experiments', value: '06' },
] as const;

export function MotionLabPage() {
  const [config, setConfig] = useState<MotionSimConfig>(DEFAULT_CONFIG);
  const [resetSignal, setResetSignal] = useState(0);
  const [runSignal, setRunSignal] = useState(0);

  const updateConfig = useCallback((patch: Partial<MotionSimConfig>) => {
    setConfig((current) => ({ ...current, ...patch }));
  }, []);

  const loadConfig = useCallback((next: MotionSimConfig) => {
    setConfig(next);
    setResetSignal((value) => value + 1);
    setRunSignal((value) => value + 1);
    scrollToId('simulator');
  }, []);

  return (
    <div className="lab motion-lab">
      <LabHeader
        module="06"
        title="Motion Lab"
        lead="Describe, measure and visualise motion along a straight line. Set the starting position, velocity and acceleration, watch the track and three live graphs, then compare two objects and test six guided experiments."
        chips={['One-dimensional kinematics', 'Constant acceleration', 'Three live graphs', 'Comparison mode', 'SI units']}
        facts={HEADER_FACTS}
      />

      <LabSectionNav
        label="Motion Lab sections"
        sections={SECTION_LINKS}
        meta="v = v₀ + at · x = x₀ + v₀t + ½at²"
      />

      <section className="lab-section" id="understand" aria-labelledby="understand-title">
        <div className="container">
          <SectionHeading
            index="01"
            eyebrow="Understand the concept"
            title="Understanding Motion"
            id="understand-title"
            description="Position, distance, displacement, speed, velocity and acceleration along a straight line, with clear examples and the equations that connect them."
          />

          <div className="law-card law-card--brief">
            <span className="law-card__label">Motion along a line</span>
            <blockquote>
              Position tells where an object is. Velocity tells how fast and which way its position
              changes. Acceleration tells how fast and which way its velocity changes.
            </blockquote>
            <p>
              Choose an origin (x = 0) and let positive point right. Distance is the total path
              length and is a scalar. Displacement Δx = x_final − x_initial is a vector along the
              line. Speed is a scalar; velocity is a vector, so its sign gives direction. Near
              Earth, free fall is a familiar constant-acceleration motion; in this lab you set the
              acceleration directly, so the same equations cover speeding up, slowing down,
              reversing and moving backward.
            </p>
            <div className="concept-brief__formulas" aria-label="Key equations">
              <span>x(t) = x₀ + v₀t + ½at²</span>
              <span>v(t) = v₀ + at</span>
              <span>v_avg = Δx / Δt</span>
              <span>v² = v₀² + 2aΔx</span>
            </div>
          </div>

          <MotionIntro />

          <details className="understand-disclosure">
            <summary>
              <span className="understand-disclosure__title">Read the full explanation</span>
              <span className="understand-disclosure__meta">9 topics · 8 equation cards</span>
            </summary>
            <div className="understand-disclosure__body">
              <UnderstandingMotion />
            </div>
          </details>
        </div>
      </section>

      <section className="lab-section" id="simulator" aria-labelledby="simulator-title">
        <div className="container">
          <SectionHeading
            index="02"
            eyebrow="Interactive simulator"
            title="Motion Simulator"
            id="simulator-title"
            description="A straight track with a fixed origin. Set the initial position, initial velocity and constant acceleration with sliders or number fields, then play, pause, step or replay. The track, nine live measurements and three graphs all use the same recorded simulation samples."
          />
          <MotionSimulator
            config={config}
            onChange={updateConfig}
            onScenario={loadConfig}
            resetSignal={resetSignal}
            runSignal={runSignal}
          />
        </div>
      </section>

      <section className="lab-section" id="diagram" aria-labelledby="diagram-title">
        <div className="container">
          <SectionHeading
            index="03"
            eyebrow="Motion diagram"
            title="Motion Diagram"
            id="diagram-title"
            description="See the object’s position at equal time intervals as dots on the track. Equal gaps mean constant velocity, growing gaps mean speeding up, shrinking gaps mean slowing down, and dots that turn back mark a reversal."
          />
          <MotionDiagram config={config} />
        </div>
      </section>

      <section className="lab-section" id="comparison" aria-labelledby="comparison-title">
        <div className="container">
          <SectionHeading
            index="04"
            eyebrow="Compare two objects"
            title="Motion Comparison"
            id="comparison-title"
            description="Put two objects on the same track with independent starting positions, velocities and accelerations. Solve whether and when they meet, which reaches a chosen destination first, and whether either changes direction."
          />
          <MotionComparison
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
            title="Test Motion"
            id="experiments-title"
            description="Six experiments. Each one loads real setups into the simulator above, so you can test each question, compare the readings and record what you observe in the results table."
          />
          <GuidedExperiments onLoad={loadConfig} />
        </div>
      </section>
    </div>
  );
}
