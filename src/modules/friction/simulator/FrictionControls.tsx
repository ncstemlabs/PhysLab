import type { CSSProperties } from 'react';
import { SegmentedControl, Slider } from '../../../components/ui/Controls';
import {
  APPLIED_FORCE_MAX,
  APPLIED_FORCE_MIN,
  FRICTION_MASS_MAX,
  FRICTION_MASS_MIN,
  FRICTION_MU_MAX,
  FRICTION_MU_MIN,
  FRICTION_SURFACES,
  INCLINE_ANGLE_MAX,
  INCLINE_ANGLE_MIN,
  criticalAngle,
  normalizeFrictionCoefficients,
  surfaceFor,
  type SurfaceId,
} from '../../../physics/friction';
import {
  HORIZONTAL_PRESETS,
  INCLINE_PRESETS,
  SURFACE_LOOK,
  activeSurfacePreset,
  type FrictionMode,
  type FrictionSimConfig,
} from './config';

interface FrictionControlsProps {
  config: FrictionSimConfig;
  onChange: (patch: Partial<FrictionSimConfig>) => void;
  onScenario: (config: FrictionSimConfig) => void;
}

function surfaceSwatch(surface: SurfaceId): CSSProperties {
  const look = SURFACE_LOOK[surface];
  return {
    background: `linear-gradient(135deg, ${look.highlight} 0%, ${look.color} 42%, ${look.base} 100%)`,
  };
}

export function FrictionControls({ config, onChange, onScenario }: FrictionControlsProps) {
  const presets = config.mode === 'incline' ? INCLINE_PRESETS : HORIZONTAL_PRESETS;
  const surface = surfaceFor(config.surface);
  const preset = activeSurfacePreset(config);
  const presetIsSurface = preset?.id === config.surface;
  const critical = criticalAngle(config.muS);

  const changeMus = (value: number) => {
    const next = normalizeFrictionCoefficients(value, config.muK);
    onChange({ muS: next.muS, muK: next.muK });
  };

  const changeMuk = (value: number) => {
    const next = normalizeFrictionCoefficients(config.muS, value);
    onChange({ muS: next.muS, muK: next.muK });
  };

  return (
    <div className="controls">
      <div className="controls__head">
        <h3>Friction controls</h3>
        <span className="controls__badge">Dry model · SI</span>
      </div>

      <section className="controls__group" aria-labelledby="friction-mode-title">
        <div className="controls__group-head">
          <h4 id="friction-mode-title">Surface</h4>
          <span>{config.mode === 'incline' ? 'Slope, no push' : 'Flat, with push'}</span>
        </div>
        <SegmentedControl<FrictionMode>
          ariaLabel="Simulator mode"
          options={[
            { value: 'horizontal', label: 'Horizontal', hint: 'A block on a flat surface with an applied push.' },
            { value: 'incline', label: 'Inclined plane', hint: 'A block on a slope of 0° to 60°, pushed only by gravity.' },
          ]}
          value={config.mode}
          onChange={(mode) => onChange({ mode })}
        />
      </section>

      <section className="controls__group" aria-labelledby="friction-quick-title">
        <div className="controls__group-head">
          <h4 id="friction-quick-title">Quick setups</h4>
          <span>Load and run</span>
        </div>
        <div className="scenario-grid scenario-grid--friction">
          {presets.map((item) => (
            <button
              key={item.id}
              type="button"
              className="scenario"
              title={item.hint}
              onClick={() => onScenario(item.config)}
            >
              <strong>{item.label}</strong>
              <span>{item.hint}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="controls__group" aria-labelledby="friction-surface-title">
        <div className="controls__group-head">
          <h4 id="friction-surface-title">Surface material</h4>
          <span>{presetIsSurface ? `${preset.name} preset` : 'Custom coefficients'}</span>
        </div>
        <div className="surface-grid" role="group" aria-label="Surface material presets">
          {FRICTION_SURFACES.map((item) => {
            const active = presetIsSurface && preset?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`surface-preset${active ? ' is-active' : ''}`}
                aria-pressed={active}
                title={item.note}
                onClick={() =>
                  onChange({ surface: item.id, muS: item.muS, muK: item.muK })
                }
              >
                <span
                  className="surface-preset__swatch"
                  style={surfaceSwatch(item.id)}
                  aria-hidden="true"
                />
                <span className="surface-preset__copy">
                  <strong>{item.name}</strong>
                  <span>
                    μs {item.muS.toFixed(2)} · μk {item.muK.toFixed(2)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="control__hint">
          {presetIsSurface
            ? `${surface.note} These are approximate dry-contact values; real friction also depends on temperature, moisture and wear.`
            : `Custom coefficients that differ from the ${surface.name.toLowerCase()} surface preset. Real friction depends on the exact pair of materials, their finish, moisture and wear.`}
        </p>
      </section>

      <section className="controls__group" aria-labelledby="friction-block-title">
        <div className="controls__group-head">
          <h4 id="friction-block-title">{config.mode === 'incline' ? 'Slope and block' : 'Block and push'}</h4>
          <span>{config.mode === 'incline' ? 'No applied push' : 'Push right or left'}</span>
        </div>
        <Slider
          id="friction-mass"
          label="Object mass"
          value={config.mass}
          min={FRICTION_MASS_MIN}
          max={FRICTION_MASS_MAX}
          step={0.5}
          unit="kg"
          digits={1}
          numberInput
          hint="Mass changes weight and normal force: a heavier block is pressed harder into the surface."
          onChange={(mass) => onChange({ mass })}
        />
        {config.mode === 'horizontal' ? (
          <Slider
            id="friction-force"
            label="Applied force"
            value={config.appliedForce}
            min={APPLIED_FORCE_MIN}
            max={APPLIED_FORCE_MAX}
            step={0.5}
            unit="N"
            digits={1}
            numberInput
            hint="Positive pushes right, negative pushes left. Drag it during a run to cross the static limit."
            onChange={(appliedForce) => onChange({ appliedForce })}
          />
        ) : (
          <Slider
            id="friction-angle"
            label="Incline angle"
            value={config.angleDeg}
            min={INCLINE_ANGLE_MIN}
            max={INCLINE_ANGLE_MAX}
            step={0.5}
            unit="°"
            digits={1}
            numberInput
            hint={`Critical angle for μs = ${config.muS.toFixed(2)}: θc = ${critical.toFixed(2)}°. The block holds while the angle is at or below θc.`}
            onChange={(angleDeg) => onChange({ angleDeg })}
          />
        )}
      </section>

      <section className="controls__group" aria-labelledby="friction-coefficients-title">
        <div className="controls__group-head">
          <h4 id="friction-coefficients-title">Friction coefficients</h4>
          <span>μs ≥ μk</span>
        </div>
        <Slider
          id="friction-mus"
          label="Static coefficient, μs"
          value={config.muS}
          min={FRICTION_MU_MIN}
          max={FRICTION_MU_MAX}
          step={0.01}
          unit=""
          digits={2}
          numberInput
          hint="Sets the largest static friction: fs(max) = μs·N. Static friction matches the push up to this limit."
          onChange={changeMus}
        />
        <Slider
          id="friction-muk"
          label="Kinetic coefficient, μk"
          value={config.muK}
          min={FRICTION_MU_MIN}
          max={config.muS}
          step={0.01}
          unit=""
          digits={2}
          numberInput
          hint="Kinetic friction while sliding: fk = μk·N. It cannot be larger than μs; lowering μs below μk lowers μk too."
          onChange={changeMuk}
        />
      </section>

      <p className="controls__note">
        Ideal dry-friction model with g = 9.81 m/s². The block holds when |F_applied| ≤ μs·N, and
        kinetic friction μk·N acts opposite the sliding direction. On a ramp, gravity along the
        slope is mg·sin θ and the normal force is mg·cos θ; sliding starts when tan θ &gt; μs.
      </p>
    </div>
  );
}
