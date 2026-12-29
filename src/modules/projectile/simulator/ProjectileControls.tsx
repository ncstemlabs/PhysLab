import { SegmentedControl, Slider, Toggle } from '../../../components/ui/Controls';
import { GRAVITY_PRESETS } from '../../../physics/gravity';
import {
  PROJECTILE_ANGLE_MAX,
  PROJECTILE_ANGLE_MIN,
  PROJECTILE_DRAG_MAX,
  PROJECTILE_DRAG_MIN,
  PROJECTILE_GRAVITY_MAX,
  PROJECTILE_GRAVITY_MIN,
  PROJECTILE_HEIGHT_MAX,
  PROJECTILE_HEIGHT_MIN,
  PROJECTILE_SPEED_MAX,
  PROJECTILE_SPEED_MIN,
} from '../../../physics/projectile';
import {
  COMPARISON_PRESETS,
  LAUNCHES,
  SINGLE_PRESETS,
  gravityPresetFor,
  type LaunchConfig,
  type LaunchId,
  type LaunchPreset,
  type ProjectileSimConfig,
} from './config';

interface ProjectileControlsProps {
  config: ProjectileSimConfig;
  onChange: (patch: Partial<ProjectileSimConfig>) => void;
  onScenario: (config: ProjectileSimConfig) => void;
}

export function ProjectileControls({ config, onChange, onScenario }: ProjectileControlsProps) {
  const patchLaunch = (id: LaunchId, patch: Partial<LaunchConfig>) => {
    if (id === 'A') onChange({ a: { ...config.a, ...patch } });
    else onChange({ b: { ...config.b, ...patch } });
  };
  const activePreset = gravityPresetFor(config.a.gravity);
  const presets = config.comparison ? COMPARISON_PRESETS : SINGLE_PRESETS;

  return (
    <div className="controls">
      <div className="controls__head">
        <h3>Launch controls</h3>
        <span className="controls__badge">Ideal + drag</span>
      </div>

      <PresetGrid
        heading={config.comparison ? 'Comparison presets' : 'Quick presets'}
        note={config.comparison ? 'Load two launches' : 'Load a setup'}
        id="projectile-presets"
        presets={presets}
        onScenario={onScenario}
      />

      {config.comparison ? (
        <div className="controls__bodies">
          {LAUNCHES.map((meta) => (
            <section
              key={meta.id}
              className="body-control"
              style={{ borderColor: meta.color }}
              aria-labelledby={`launch-${meta.id}-title`}
            >
              <div className="body-control__head">
                <span className="body-control__dot" style={{ background: meta.color }} />
                <h4 id={`launch-${meta.id}-title`}>{meta.label}</h4>
              </div>
              <LaunchFields
                idPrefix={`launch-${meta.id}`}
                launch={meta.id === 'A' ? config.a : config.b}
                numberInput
                withForces
                onPatch={(patch) => patchLaunch(meta.id, patch)}
              />
            </section>
          ))}
        </div>
      ) : (
        <>
          <section className="controls__group" aria-labelledby="projectile-launch">
            <div className="controls__group-head">
              <h4 id="projectile-launch">Launch</h4>
              <span>From the launcher</span>
            </div>
            <LaunchFields
              idPrefix="launch-a"
              launch={config.a}
              numberInput
              onPatch={(patch) => patchLaunch('A', patch)}
            />
          </section>

          <section className="controls__group" aria-labelledby="projectile-gravity">
            <div className="controls__group-head">
              <h4 id="projectile-gravity">Gravity</h4>
              <span>{activePreset ? activePreset.note : 'Custom value'}</span>
            </div>
            <SegmentedControl
              label="Gravity preset"
              options={GRAVITY_PRESETS.map((preset) => ({
                value: preset.id as string,
                label: preset.name,
                hint: `${preset.gravity} m/s² · ${preset.note}`,
              }))}
              value={activePreset?.id ?? ''}
              onChange={(id) => {
                const preset = GRAVITY_PRESETS.find((item) => item.id === id);
                if (preset) patchLaunch('A', { gravity: preset.gravity });
              }}
            />
            <Slider
              id="projectile-gravity-value"
              label="Gravitational acceleration"
              value={config.a.gravity}
              min={PROJECTILE_GRAVITY_MIN}
              max={PROJECTILE_GRAVITY_MAX}
              step={0.01}
              unit="m/s²"
              digits={2}
              hint="Choose a preset or type any value from 0.5 to 30 m/s²."
              numberInput
              onChange={(gravity) => patchLaunch('A', { gravity })}
            />
          </section>

          <section className="controls__group" aria-labelledby="projectile-air">
            <div className="controls__group-head">
              <h4 id="projectile-air">Air resistance</h4>
              <span>Quadratic drag</span>
            </div>
            <Toggle
              id="projectile-air-toggle"
              label="Air resistance"
              description="Adds drag opposite the velocity: a = −k·|v|·v."
              checked={config.a.airResistance}
              onChange={(airResistance) => patchLaunch('A', { airResistance })}
            />
            {config.a.airResistance ? (
              <Slider
                id="projectile-drag"
                label="Drag coefficient"
                value={config.a.drag}
                min={PROJECTILE_DRAG_MIN}
                max={PROJECTILE_DRAG_MAX}
                step={0.005}
                unit="1/m"
                digits={3}
                hint="k = ½·ρ·C_d·A / m. Larger k means stronger drag."
                numberInput
                onChange={(drag) => patchLaunch('A', { drag })}
              />
            ) : (
              <p className="control__hint">
                Off: the projectile follows the ideal parabola with constant horizontal velocity.
              </p>
            )}
          </section>
        </>
      )}

      <section className="controls__group" aria-labelledby="projectile-mode">
        <div className="controls__group-head">
          <h4 id="projectile-mode">Comparison mode</h4>
        </div>
        <Toggle
          id="projectile-comparison"
          label="Compare two launches"
          description="Two independent launches on one shared grid."
          checked={config.comparison}
          onChange={(comparison) => onChange({ comparison })}
        />
      </section>

      <p className="controls__note">
        Ideal model: ax = 0 and ay = −g, so x is linear in time and y is a parabola. With air
        resistance on, drag always points opposite to the velocity and the path is integrated with
        small Runge–Kutta steps, so it is no longer a parabola. Angles are measured from the
        horizontal; launch height is measured above the ground.
      </p>
    </div>
  );
}

interface PresetGridProps {
  heading: string;
  note: string;
  id: string;
  presets: readonly LaunchPreset[];
  onScenario: (config: ProjectileSimConfig) => void;
}

function PresetGrid({ heading, note, id, presets, onScenario }: PresetGridProps) {
  return (
    <section className="controls__group" aria-labelledby={id}>
      <div className="controls__group-head">
        <h4 id={id}>{heading}</h4>
        <span>{note}</span>
      </div>
      <div className="scenario-grid">
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="scenario"
            title={preset.hint}
            onClick={() => onScenario(preset.config)}
          >
            <strong>{preset.label}</strong>
            <span>{preset.hint}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

interface LaunchFieldsProps {
  idPrefix: string;
  launch: LaunchConfig;
  numberInput?: boolean;
  /** Comparison launches carry their own gravity and air resistance controls. */
  withForces?: boolean;
  onPatch: (patch: Partial<LaunchConfig>) => void;
}

function LaunchFields({
  idPrefix,
  launch,
  numberInput = false,
  withForces = false,
  onPatch,
}: LaunchFieldsProps) {
  const activeGravity = gravityPresetFor(launch.gravity);
  return (
    <>
      <Slider
        id={`${idPrefix}-speed`}
        label="Initial velocity"
        value={launch.speed}
        min={PROJECTILE_SPEED_MIN}
        max={PROJECTILE_SPEED_MAX}
        step={0.5}
        unit="m/s"
        digits={1}
        numberInput={numberInput}
        tip="The launch speed v₀ along the barrel. Its horizontal and vertical parts are v₀·cos θ and v₀·sin θ."
        onChange={(speed) => onPatch({ speed })}
      />
      <Slider
        id={`${idPrefix}-angle`}
        label="Launch angle"
        value={launch.angle}
        min={PROJECTILE_ANGLE_MIN}
        max={PROJECTILE_ANGLE_MAX}
        step={1}
        unit="°"
        digits={0}
        numberInput={numberInput}
        hint="0° is horizontal, 45° is the ideal maximum-range angle from ground level, 90° is straight up."
        onChange={(angle) => onPatch({ angle })}
      />
      <Slider
        id={`${idPrefix}-height`}
        label="Launch height"
        value={launch.height}
        min={PROJECTILE_HEIGHT_MIN}
        max={PROJECTILE_HEIGHT_MAX}
        step={0.5}
        unit="m"
        digits={1}
        numberInput={numberInput}
        hint="Height of the launch point above the ground."
        onChange={(height) => onPatch({ height })}
      />
      {withForces ? (
        <>
      <SegmentedControl
        label="Gravity"
        options={GRAVITY_PRESETS.map((preset) => ({
          value: preset.id as string,
          label: preset.name,
          hint: `${preset.gravity} m/s² · ${preset.note}`,
        }))}
        value={activeGravity?.id ?? ''}
        onChange={(id) => {
          const preset = GRAVITY_PRESETS.find((item) => item.id === id);
          if (preset) onPatch({ gravity: preset.gravity });
        }}
      />
      <Slider
        id={`${idPrefix}-gravity`}
        label="Gravitational acceleration"
        value={launch.gravity}
        min={PROJECTILE_GRAVITY_MIN}
        max={PROJECTILE_GRAVITY_MAX}
        step={0.01}
        unit="m/s²"
        digits={2}
        numberInput={numberInput}
        onChange={(gravity) => onPatch({ gravity })}
      />
      <Toggle
        id={`${idPrefix}-air`}
        label="Air resistance"
        description="Quadratic drag: a = −k·|v|·v."
        checked={launch.airResistance}
        onChange={(airResistance) => onPatch({ airResistance })}
      />
      {launch.airResistance ? (
        <Slider
          id={`${idPrefix}-drag`}
          label="Drag coefficient"
          value={launch.drag}
          min={PROJECTILE_DRAG_MIN}
          max={PROJECTILE_DRAG_MAX}
          step={0.005}
          unit="1/m"
          digits={3}
          numberInput={numberInput}
          onChange={(drag) => onPatch({ drag })}
        />
      ) : null}
        </>
      ) : null}
    </>
  );
}
