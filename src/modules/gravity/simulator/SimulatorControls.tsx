import {
  GRAVITY_MAX,
  GRAVITY_MIN,
  GRAVITY_PRESETS,
  HEIGHT_MAX,
  HEIGHT_MIN,
  INITIAL_VELOCITY_MAX,
  MASS_MAX,
  MASS_MIN,
} from '../../../physics/gravity';
import { SegmentedControl, Slider, Toggle } from '../../../components/ui/Controls';
import {
  OBJECT_SHAPES,
  presetForGravity,
  type BodyConfig,
  type GravitySimConfig,
  type ObjectShape,
} from './config';

interface SimulatorControlsProps {
  config: GravitySimConfig;
  onChange: (patch: Partial<GravitySimConfig>) => void;
}

export function SimulatorControls({ config, onChange }: SimulatorControlsProps) {
  const activePreset = presetForGravity(config.gravity);

  const updateBody = (id: 'A' | 'B', patch: Partial<BodyConfig>) => {
    if (id === 'A') {
      onChange({ bodyA: { ...config.bodyA, ...patch } });
    } else {
      onChange({ bodyB: { ...config.bodyB, ...patch } });
    }
  };

  const presetOptions = GRAVITY_PRESETS.map((preset) => ({
    value: preset.id as string,
    label: preset.name,
    hint: `${preset.gravity} m/s² · ${preset.note}`,
  }));

  return (
    <div className="controls">
      <div className="controls__head">
        <h3>Experiment controls</h3>
        <span className="controls__badge">Ideal model</span>
      </div>

      <section className="controls__group" aria-labelledby="controls-environment">
        <div className="controls__group-head">
          <h4 id="controls-environment">Environment</h4>
          <span>{activePreset ? activePreset.note : 'Custom value'}</span>
        </div>
        <SegmentedControl
          label="Gravity preset"
          options={presetOptions}
          value={activePreset?.id ?? ''}
          onChange={(id) => {
            const preset = GRAVITY_PRESETS.find((item) => item.id === id);
            if (preset) onChange({ gravity: preset.gravity });
          }}
        />
        <Slider
          id="gravity"
          label="Gravitational acceleration"
          value={config.gravity}
          min={GRAVITY_MIN}
          max={GRAVITY_MAX}
          step={0.01}
          unit="m/s²"
          digits={2}
          onChange={(gravity) => onChange({ gravity })}
        />
      </section>

      <section className="controls__group" aria-labelledby="controls-setup">
        <div className="controls__group-head">
          <h4 id="controls-setup">Release conditions</h4>
          <span>Shared by both objects</span>
        </div>
        <Slider
          id="initial-velocity"
          label="Initial velocity, downward"
          value={config.initialVelocity}
          min={0}
          max={INITIAL_VELOCITY_MAX}
          step={0.1}
          unit="m/s"
          digits={1}
          onChange={(initialVelocity) => onChange({ initialVelocity })}
        />
      </section>

      <section className="controls__group" aria-labelledby="controls-appearance">
        <div className="controls__group-head">
          <h4 id="controls-appearance">Object appearance</h4>
          <span>Display only</span>
        </div>
        <SegmentedControl<ObjectShape>
          label="Object shape"
          options={OBJECT_SHAPES.map((shape) => ({ value: shape.id, label: shape.label }))}
          value={config.shape}
          onChange={(shape) => onChange({ shape })}
        />
      </section>

      <section className="controls__group" aria-labelledby="controls-mode">
        <div className="controls__group-head">
          <h4 id="controls-mode">Comparison mode</h4>
        </div>
        <Toggle
          id="comparison"
          label="Compare two objects"
          description="Two masses, two drop heights, one gravity field."
          checked={config.comparison}
          onChange={(comparison) => onChange({ comparison })}
        />
      </section>

      {config.comparison ? (
        <div className="controls__bodies">
          {(['A', 'B'] as const).map((id) => {
            const body = id === 'A' ? config.bodyA : config.bodyB;
            const accent = id === 'A' ? 'var(--body-a)' : 'var(--body-b)';
            return (
              <section
                key={id}
                className="body-control"
                style={{ borderColor: accent }}
                aria-labelledby={`body-${id}-title`}
              >
                <div className="body-control__head">
                  <span className="body-control__dot" style={{ background: accent }} />
                  <h4 id={`body-${id}-title`}>Object {id}</h4>
                </div>
                <Slider
                  id={`body-${id}-height`}
                  label="Drop height"
                  value={body.height}
                  min={HEIGHT_MIN}
                  max={HEIGHT_MAX}
                  step={0.5}
                  unit="m"
                  digits={1}
                  onChange={(height) => updateBody(id, { height })}
                />
                <Slider
                  id={`body-${id}-mass`}
                  label="Mass"
                  value={body.mass}
                  min={MASS_MIN}
                  max={MASS_MAX}
                  step={0.1}
                  unit="kg"
                  digits={1}
                  onChange={(mass) => updateBody(id, { mass })}
                />
              </section>
            );
          })}
        </div>
      ) : (
        <section className="controls__group" aria-labelledby="controls-object">
          <div className="controls__group-head">
            <h4 id="controls-object">Object</h4>
            <span>Single body</span>
          </div>
          <Slider
            id="drop-height"
            label="Drop height"
            value={config.bodyA.height}
            min={HEIGHT_MIN}
            max={HEIGHT_MAX}
            step={0.5}
            unit="m"
            digits={1}
            onChange={(height) => updateBody('A', { height })}
          />
          <Slider
            id="mass"
            label="Mass"
            value={config.bodyA.mass}
            min={MASS_MIN}
            max={MASS_MAX}
            step={0.1}
            unit="kg"
            digits={1}
            hint="Weight = m·g. Mass changes weight, not ideal free-fall acceleration."
            onChange={(mass) => updateBody('A', { mass })}
          />
        </section>
      )}

      <p className="controls__note">
        Downward direction is positive. Air resistance is neglected, so every object in the same
        field follows the same trajectory regardless of mass.
      </p>
    </div>
  );
}
