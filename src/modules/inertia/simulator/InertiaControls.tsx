import { SegmentedControl, Slider, Toggle } from '../../../components/ui/Controls';
import {
  APPLIED_FORCE_MAX,
  FRICTION_MAX,
  FRICTION_MIN,
  INITIAL_SPEED_MAX,
  INERTIA_MASS_MAX,
  INERTIA_MASS_MIN,
  type ForceDirection,
} from '../../../physics/inertia';
import { SCENARIOS, type InertiaSimConfig } from './config';

interface InertiaControlsProps {
  config: InertiaSimConfig;
  onChange: (patch: Partial<InertiaSimConfig>) => void;
  onScenario: (config: InertiaSimConfig) => void;
}

export function InertiaControls({ config, onChange, onScenario }: InertiaControlsProps) {
  return (
    <div className="controls">
      <div className="controls__head">
        <h3>Experiment controls</h3>
        <span className="controls__badge">Ideal model</span>
      </div>

      <section className="controls__group" aria-labelledby="inertia-scenarios">
        <div className="controls__group-head">
          <h4 id="inertia-scenarios">Quick scenarios</h4>
          <span>Load a setup</span>
        </div>
        <div className="scenario-grid">
          {SCENARIOS.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              className="scenario"
              title={scenario.hint}
              onClick={() => onScenario(scenario.config)}
            >
              <strong>{scenario.label}</strong>
              <span>{scenario.hint}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="controls__group" aria-labelledby="inertia-forces">
        <div className="controls__group-head">
          <h4 id="inertia-forces">Forces</h4>
          <span>Friction acts along the track</span>
        </div>
        <Slider
          id="applied-force"
          label="Applied force"
          value={config.appliedForce}
          min={0}
          max={APPLIED_FORCE_MAX}
          step={0.5}
          unit="N"
          digits={1}
          tip="The push or pull on the cart. Only the net force changes the motion."
          onChange={(appliedForce) => onChange({ appliedForce })}
        />
        <SegmentedControl<ForceDirection>
          label="Force direction"
          options={[
            { value: 'right', label: '→ Right', hint: 'Push or pull to the right' },
            { value: 'left', label: '← Left', hint: 'Push or pull to the left' },
          ]}
          value={config.direction}
          onChange={(direction) => onChange({ direction })}
        />
        <Slider
          id="friction"
          label="Friction coefficient"
          value={config.friction}
          min={FRICTION_MIN}
          max={FRICTION_MAX}
          step={0.01}
          unit="μ"
          digits={2}
          hint="f = μmg. Set μ = 0 for a frictionless track."
          tip="μ sets the largest friction force, μmg. Kinetic friction always opposes the velocity; static friction holds a resting cart until the applied force passes μmg."
          onChange={(friction) => onChange({ friction })}
        />
      </section>

      <section className="controls__group" aria-labelledby="inertia-cart">
        <div className="controls__group-head">
          <h4 id="inertia-cart">Cart</h4>
          <span>{config.comparison ? 'Different masses' : 'Single cart'}</span>
        </div>

        {config.comparison ? (
          <div className="controls__bodies">
            {(['A', 'B'] as const).map((id) => {
              const accent = id === 'A' ? 'var(--body-a)' : 'var(--body-b)';
              const value = id === 'A' ? config.massA : config.massB;
              return (
                <div
                  key={id}
                  className="body-control"
                  style={{ borderColor: accent }}
                  aria-labelledby={`cart-${id}-title`}
                >
                  <div className="body-control__head">
                    <span className="body-control__dot" style={{ background: accent }} />
                    <h4 id={`cart-${id}-title`}>Cart {id}</h4>
                  </div>
                  <Slider
                    id={`cart-${id}-mass`}
                    label="Mass"
                    value={value}
                    min={INERTIA_MASS_MIN}
                    max={INERTIA_MASS_MAX}
                    step={0.1}
                    unit="kg"
                    digits={1}
                    onChange={(mass) =>
                      onChange(id === 'A' ? { massA: mass } : { massB: mass })
                    }
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <Slider
            id="cart-mass"
            label="Cart mass"
            value={config.massA}
            min={INERTIA_MASS_MIN}
            max={INERTIA_MASS_MAX}
            step={0.1}
            unit="kg"
            digits={1}
            hint="More mass means more inertia: the same net force gives less acceleration."
            onChange={(massA) => onChange({ massA })}
          />
        )}

        <Slider
          id="initial-speed"
          label="Initial velocity"
          value={config.initialVelocity}
          min={0}
          max={INITIAL_SPEED_MAX}
          step={0.1}
          unit="m/s"
          digits={1}
          hint="The cart starts moving to the right at this speed."
          tip="With no friction and no applied force, this velocity stays constant. The cart needs no continuous force to keep moving."
          onChange={(initialVelocity) => onChange({ initialVelocity })}
        />
      </section>

      <section className="controls__group" aria-labelledby="inertia-mode">
        <div className="controls__group-head">
          <h4 id="inertia-mode">Comparison mode</h4>
        </div>
        <Toggle
          id="comparison"
          label="Compare two carts"
          description="Two masses, one force, one track."
          checked={config.comparison}
          onChange={(comparison) => onChange({ comparison })}
        />
      </section>

      <p className="controls__note">
        Normal force N = mg. The largest friction force is μN. Static and kinetic friction share
        the same coefficient μ in this model. The net force is the applied force plus friction,
        and acceleration follows ΣF = ma. With μ = 0 and no applied force, the velocity never
        changes.
      </p>
    </div>
  );
}
