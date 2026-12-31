import type { CSSProperties } from 'react';
import { SegmentedControl, Slider } from '../../../components/ui/Controls';
import {
  COLLISION_INELASTIC_MAX,
  COLLISION_INELASTIC_MIN,
  COLLISION_MASS_MAX,
  COLLISION_MASS_MIN,
  COLLISION_POSITION_A_MAX,
  COLLISION_POSITION_A_MIN,
  COLLISION_POSITION_B_MAX,
  COLLISION_POSITION_B_MIN,
  COLLISION_VELOCITY_MAX,
  COLLISION_VELOCITY_MIN,
  type CollisionKind,
} from '../../../physics/collisions';
import {
  COLLISION_KINDS,
  OBJECT_COLORS,
  OBJECT_SHAPES,
  PRESETS,
  effectiveRestitution,
  type CollisionObjectConfig,
  type CollisionSimConfig,
  type ObjectId,
  type ObjectShape,
} from './config';

interface CollisionControlsProps {
  config: CollisionSimConfig;
  onChange: (patch: Partial<CollisionSimConfig>) => void;
  onScenario: (config: CollisionSimConfig) => void;
}

export function CollisionControls({ config, onChange, onScenario }: CollisionControlsProps) {
  const kind = COLLISION_KINDS.find((item) => item.value === config.kind) ?? COLLISION_KINDS[0];
  const e = effectiveRestitution(config);
  const restitutionValue = Math.min(
    Math.max(config.restitution, COLLISION_INELASTIC_MIN),
    COLLISION_INELASTIC_MAX,
  );

  const patchObject = (id: ObjectId, patch: Partial<CollisionObjectConfig>) => {
    if (id === 'A') onChange({ a: { ...config.a, ...patch } });
    else onChange({ b: { ...config.b, ...patch } });
  };

  return (
    <div className="controls">
      <div className="controls__head">
        <h3>Collision controls</h3>
        <span className="controls__badge">1D · isolated</span>
      </div>

      <section className="controls__group" aria-labelledby="collision-presets">
        <div className="controls__group-head">
          <h4 id="collision-presets">Collision presets</h4>
          <span>Load and run</span>
        </div>
        <div className="scenario-grid scenario-grid--collision">
          {PRESETS.map((preset) => (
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

      <section className="controls__group" aria-labelledby="collision-kind-title">
        <div className="controls__group-head">
          <h4 id="collision-kind-title">Collision type</h4>
          <span>{e === 1 ? 'e = 1' : e === 0 ? 'e = 0' : `e = ${e.toFixed(2)}`}</span>
        </div>
        <SegmentedControl<CollisionKind>
          ariaLabel="Collision type"
          options={COLLISION_KINDS.map((item) => ({
            value: item.value,
            label: item.button,
            hint: `${item.name} · ${item.eLabel}`,
          }))}
          value={config.kind}
          onChange={(nextKind) => onChange({ kind: nextKind })}
        />
        <div className={`kind-note kind-note--${config.kind}`} role="note">
          <div className="kind-note__head">
            <strong>{kind.name}</strong>
            <span>{kind.eLabel}</span>
          </div>
          <p>{kind.summary}</p>
        </div>
        {config.kind === 'inelastic' ? (
          <Slider
            id="collision-restitution"
            label="Coefficient of restitution, e"
            value={restitutionValue}
            min={COLLISION_INELASTIC_MIN}
            max={COLLISION_INELASTIC_MAX}
            step={0.05}
            unit="e"
            digits={2}
            numberInput
            hint="0 < e < 1. Closer to 1 bounces more; closer to 0 loses more kinetic energy."
            onChange={(restitution) => onChange({ restitution })}
          />
        ) : null}
      </section>

      <section className="controls__group" aria-labelledby="collision-objects-title">
        <div className="controls__group-head">
          <h4 id="collision-objects-title">Objects</h4>
          <span>Mass, velocity, position, look</span>
        </div>
        <div className="controls__bodies">
          <ObjectFields
            id="A"
            object={config.a}
            onPatch={(patch) => patchObject('A', patch)}
          />
          <ObjectFields
            id="B"
            object={config.b}
            onPatch={(patch) => patchObject('B', patch)}
          />
        </div>
      </section>

      <p className="controls__note">
        Ideal 1D collisions on a frictionless, isolated track. Mass sets the drawn size: radius = 0.38 +
        0.30·∛m, so volume follows mass. Positive velocity points right, negative points left. The
        solver uses p = mv, KE = ½mv² and e = (v₂ − v₁)/(u₁ − u₂) with the final velocity equations,
        and resolves each collision once at the contact instant.
      </p>
    </div>
  );
}

interface ObjectFieldsProps {
  id: ObjectId;
  object: CollisionObjectConfig;
  onPatch: (patch: Partial<CollisionObjectConfig>) => void;
}

function ObjectFields({ id, object, onPatch }: ObjectFieldsProps) {
  const isA = id === 'A';
  const label = `Object ${id}`;
  const positionMin = isA ? COLLISION_POSITION_A_MIN : COLLISION_POSITION_B_MIN;
  const positionMax = isA ? COLLISION_POSITION_A_MAX : COLLISION_POSITION_B_MAX;

  return (
    <div
      className="body-control collision-object"
      style={{ borderColor: object.color }}
      aria-labelledby={`object-${id}-title`}
    >
      <div className="body-control__head">
        <span className="body-control__dot" style={{ background: object.color }} aria-hidden="true" />
        <h4 id={`object-${id}-title`}>{label}</h4>
        <span className="collision-object__start">{isA ? 'Starts on the left' : 'Starts on the right'}</span>
      </div>

      <Slider
        id={`object-${id}-mass`}
        label={`${label} mass`}
        value={object.mass}
        min={COLLISION_MASS_MIN}
        max={COLLISION_MASS_MAX}
        step={0.1}
        unit="kg"
        digits={1}
        numberInput
        onChange={(mass) => onPatch({ mass })}
      />
      <Slider
        id={`object-${id}-velocity`}
        label={`${label} initial velocity`}
        value={object.velocity}
        min={COLLISION_VELOCITY_MIN}
        max={COLLISION_VELOCITY_MAX}
        step={0.1}
        unit="m/s"
        digits={1}
        numberInput
        hint={isA ? 'Negative moves left, positive moves right.' : undefined}
        onChange={(velocity) => onPatch({ velocity })}
      />
      <Slider
        id={`object-${id}-position`}
        label={`${label} initial position`}
        value={object.position}
        min={positionMin}
        max={positionMax}
        step={0.1}
        unit="m"
        digits={1}
        numberInput
        onChange={(position) => onPatch({ position })}
      />

      <SegmentedControl<ObjectShape>
        ariaLabel={`${label} shape`}
        options={OBJECT_SHAPES.map((shape) => ({
          value: shape.value,
          label: shape.label,
          hint: shape.hint,
        }))}
        value={object.shape}
        onChange={(shape) => onPatch({ shape })}
      />

      <div className="swatch-field">
        <span className="control__label" id={`object-${id}-color-label`}>
          {label} colour
        </span>
        <div className="swatches" role="group" aria-labelledby={`object-${id}-color-label`}>
          {OBJECT_COLORS.map((color) => {
            const active = color.value === object.color;
            return (
              <button
                key={color.value}
                type="button"
                className={`swatch${active ? ' is-active' : ''}`}
                style={{ '--swatch': color.value } as CSSProperties}
                aria-label={`${color.name} for ${label}`}
                aria-pressed={active}
                title={color.name}
                onClick={() => onPatch({ color: color.value })}
              >
                <span className="swatch__tick" aria-hidden="true">
                  ✓
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
