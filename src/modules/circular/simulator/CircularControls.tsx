import { SegmentedControl, Slider } from '../../../components/ui/Controls';
import { formatNumber } from '../../../lib/format';
import {
  angularVelocityMagnitude,
  centripetalAcceleration,
  tangentialSpeed,
  type RotationDirection,
} from '../../../physics/circular';
import {
  CIRCULAR_DURATION_MAX,
  CIRCULAR_DURATION_MIN,
  CIRCULAR_MASS_MAX,
  CIRCULAR_MASS_MIN,
  CIRCULAR_RADIUS_MAX,
  CIRCULAR_RADIUS_MIN,
  CIRCULAR_SPEED_MAX,
  CIRCULAR_SPEED_MIN,
  CIRCULAR_TANGENTIAL_ACCEL_MAX,
  CIRCULAR_TANGENTIAL_ACCEL_MIN,
  COMPARISON_PRESETS,
  SINGLE_PRESETS,
  changeCircularAngularVelocity,
  changeCircularDirection,
  changeCircularMass,
  changeCircularRadius,
  changeCircularSpeed,
  omegaSliderStep,
  type CircularControlMode,
  type CircularMotionMode,
  type CircularObjectConfig,
  type CircularSimConfig,
  type ObjectId,
} from './config';

interface CircularControlsProps {
  config: CircularSimConfig;
  onChange: (patch: Partial<CircularSimConfig>) => void;
  onScenario: (config: CircularSimConfig) => void;
}

type SetupMode = 'single' | 'compare';

const MASS_HINT = 'Mass of the moving object, 0.1 to 20 kg. Changing mass does not reset the run: it updates centripetal force F_c = m a_c at once.';
const DURATION_HINT = 'Time limit for the run, 2 s to 60 s. Changing it resets the simulation.';
const TANGENTIAL_ACCEL_HINT =
  'Rate of change of tangential speed, a_t = dv/dt, from −5 to +5 m/s². Positive values speed the object up; negative values slow it down until it stops at zero speed; zero keeps the speed constant.';
const CONTROL_MODE_HINT =
  'Equivalent ways to set the same motion. Speed control holds v while you edit it and recalculates ω = v/r. Angular-velocity control edits ω and recalculates v = rω.';
const MOTION_MODE_HINT =
  'Uniform motion keeps the tangential speed constant. Non-uniform motion adds a tangential acceleration that changes the speed along the same circular path.';

const DIRECTION_OPTIONS: readonly {
  value: RotationDirection;
  label: string;
  title: string;
}[] = [
  {
    value: 'ccw',
    label: '↺ Counterclockwise',
    title: 'Counterclockwise: angular displacement and angular velocity are positive',
  },
  {
    value: 'cw',
    label: '↻ Clockwise',
    title: 'Clockwise: angular displacement and angular velocity are negative',
  },
];

export function CircularControls({ config, onChange, onScenario }: CircularControlsProps) {
  const presets = config.comparison ? COMPARISON_PRESETS : SINGLE_PRESETS;

  const changeObject = (id: ObjectId, next: CircularObjectConfig) => {
    onChange(id === 'A' ? { a: next } : { b: next });
  };

  const objectSliders = (id: ObjectId, object: CircularObjectConfig, title: string) => {
    const prefix = `circular-${id.toLowerCase()}`;
    const omega = angularVelocityMagnitude(object.speed, object.radius);
    const omegaMin = CIRCULAR_SPEED_MIN / object.radius;
    const omegaMax = CIRCULAR_SPEED_MAX / object.radius;
    const omegaStep = omegaSliderStep(object.radius);
    const linkedAcceleration = centripetalAcceleration(object.speed, object.radius);
    const radiusHint =
      config.controlMode === 'omega'
        ? 'Radius of the circular path, 0.2 to 20 m. In angular-velocity control, changing r keeps ω fixed and updates v = rω.'
        : 'Radius of the circular path, 0.2 to 20 m. Changing r keeps tangential speed v fixed and updates ω = v/r and a_c = v²/r.';
    const speedHint =
      'Tangential speed along the circular path, 0.1 to 30 m/s. Angular velocity updates as ω = v/r and centripetal acceleration as a_c = v²/r.';
    const omegaHint =
      'Angular velocity magnitude about the centre. Tangential speed updates as v = rω and centripetal acceleration as a_c = rω². The sign of ω is set by the rotation direction.';

    return (
      <section className="controls__group" aria-labelledby={`${prefix}-title`}>
        <div className="controls__group-head">
          <h4 id={`${prefix}-title`} className="motion-object-title">
            <span
              className={`motion-object-dot circular-object-dot circular-object-dot--${id.toLowerCase()}`}
              aria-hidden="true"
            />
            {title}
          </h4>
          <span>
            {formatNumber(object.speed, 2)} m/s · ω {formatNumber(omega, 2)} rad/s
          </span>
        </div>

        <Slider
          id={`${prefix}-mass`}
          label="Mass, m"
          value={object.mass}
          min={CIRCULAR_MASS_MIN}
          max={CIRCULAR_MASS_MAX}
          step={0.1}
          unit="kg"
          digits={1}
          numberInput
          hint={MASS_HINT}
          onChange={(mass) => changeObject(id, { ...changeCircularMass(config, id, mass)[id === 'A' ? 'a' : 'b'] })}
        />

        <Slider
          id={`${prefix}-radius`}
          label="Radius, r"
          value={object.radius}
          min={CIRCULAR_RADIUS_MIN}
          max={CIRCULAR_RADIUS_MAX}
          step={0.1}
          unit="m"
          digits={2}
          numberInput
          hint={radiusHint}
          onChange={(radius) =>
            changeObject(id, changeCircularRadius(config, id, radius)[id === 'A' ? 'a' : 'b'])
          }
        />

        {config.controlMode === 'speed' ? (
          <Slider
            id={`${prefix}-speed`}
            label="Tangential speed, v"
            value={object.speed}
            min={CIRCULAR_SPEED_MIN}
            max={CIRCULAR_SPEED_MAX}
            step={0.1}
            unit="m/s"
            digits={2}
            numberInput
            hint={speedHint}
            onChange={(speed) =>
              changeObject(id, changeCircularSpeed(config, id, speed)[id === 'A' ? 'a' : 'b'])
            }
          />
        ) : (
          <Slider
            id={`${prefix}-omega`}
            label="Angular velocity, ω"
            value={omega}
            min={omegaMin}
            max={omegaMax}
            step={omegaStep}
            sliderStep="any"
            unit="rad/s"
            digits={2}
            numberInput
            hint={omegaHint}
            onChange={(value) =>
              changeObject(
                id,
                changeCircularAngularVelocity(config, id, value)[id === 'A' ? 'a' : 'b'],
              )
            }
          />
        )}

        <p className="control__hint circular-link">
          {config.controlMode === 'speed' ? (
            <>
              Linked by v = rω: ω = {formatNumber(object.speed, 2)} / {formatNumber(object.radius, 2)}{' '}
              = <strong>{formatNumber(omega, 2)} rad/s</strong> · a_c = v²/r ={' '}
              <strong>{formatNumber(linkedAcceleration, 2)} m/s²</strong>
            </>
          ) : (
            <>
              Linked by v = rω: v = {formatNumber(object.radius, 2)} × {formatNumber(omega, 2)} ={' '}
              <strong>{formatNumber(tangentialSpeed(object.radius, omega), 2)} m/s</strong> · a_c =
              rω² = <strong>{formatNumber(linkedAcceleration, 2)} m/s²</strong>
            </>
          )}
        </p>

        <div className="control">
          <span className="control__label" id={`${prefix}-direction-label`}>
            Rotation direction
          </span>
          <div
            className="segmented"
            role="group"
            aria-labelledby={`${prefix}-direction-label`}
          >
            {DIRECTION_OPTIONS.map((option) => {
              const active = object.direction === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={`segmented__item${active ? ' is-active' : ''}`}
                  aria-pressed={active}
                  title={option.title}
                  onClick={() =>
                    changeObject(
                      id,
                      changeCircularDirection(config, id, option.value)[id === 'A' ? 'a' : 'b'],
                    )
                  }
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="controls circular-controls">
      <div className="controls__head">
        <h3>Circular controls</h3>
        <span className="controls__badge">v = rω · SI</span>
      </div>

      <section className="controls__group" aria-labelledby="circular-setup-title">
        <div className="controls__group-head">
          <h4 id="circular-setup-title">Setup</h4>
          <span>{config.comparison ? 'Two objects' : 'One object'}</span>
        </div>
        <SegmentedControl<SetupMode>
          label="Simulator setup"
          options={[
            {
              value: 'single',
              label: 'Single object',
              hint: 'Run and measure one object on a circular path.',
            },
            {
              value: 'compare',
              label: 'Compare two',
              hint: 'Run objects A and B on two independent circular paths and compare their motion.',
            },
          ]}
          value={config.comparison ? 'compare' : 'single'}
          onChange={(mode) => onChange({ comparison: mode === 'compare' })}
        />

        <SegmentedControl<CircularMotionMode>
          label="Motion type"
          options={[
            {
              value: 'uniform',
              label: 'Uniform',
              hint: 'Constant tangential speed, constant angular velocity and constant centripetal acceleration magnitude.',
            },
            {
              value: 'nonUniform',
              label: 'Non-uniform',
              hint: 'Tangential acceleration changes the speed along the circular path.',
            },
          ]}
          value={config.motionMode}
          onChange={(motionMode) => onChange({ motionMode })}
        />

        <SegmentedControl<CircularControlMode>
          label="Control motion with"
          options={[
            {
              value: 'speed',
              label: 'Tangential speed v',
              hint: 'Edit tangential speed; angular velocity follows from ω = v/r.',
            },
            {
              value: 'omega',
              label: 'Angular velocity ω',
              hint: 'Edit angular velocity; tangential speed follows from v = rω.',
            },
          ]}
          value={config.controlMode}
          onChange={(controlMode) => onChange({ controlMode })}
        />

        {config.motionMode === 'nonUniform' ? (
          <>
            <Slider
              id="circular-tangential-accel"
              label="Tangential acceleration, a_t"
              value={config.tangentialAcceleration}
              min={CIRCULAR_TANGENTIAL_ACCEL_MIN}
              max={CIRCULAR_TANGENTIAL_ACCEL_MAX}
              step={0.1}
              unit="m/s²"
              digits={2}
              numberInput
              hint={TANGENTIAL_ACCEL_HINT}
              onChange={(tangentialAcceleration) => onChange({ tangentialAcceleration })}
            />
            <p className="control__hint circular-link">
              <strong>a_t = dv/dt</strong> changes speed · <strong>a_c = v²/r</strong> changes
              direction ·{' '}
              {config.tangentialAcceleration > 0.0001
                ? 'positive a_t speeds the object up.'
                : config.tangentialAcceleration < -0.0001
                  ? 'negative a_t slows the object down until it stops.'
                  : 'a_t = 0 gives uniform speed.'}
            </p>
          </>
        ) : (
          <p className="control__hint circular-link">
            {MOTION_MODE_HINT}
          </p>
        )}
        <p className="control__hint circular-link">{CONTROL_MODE_HINT}</p>
      </section>

      <section className="controls__group" aria-labelledby="circular-presets-title">
        <div className="controls__group-head">
          <h4 id="circular-presets-title">
            {config.comparison ? 'Comparison presets' : 'Circular presets'}
          </h4>
          <span>Load and run</span>
        </div>
        <div className="scenario-grid scenario-grid--motion scenario-grid--circular">
          {presets.map((item) => (
            <button
              key={item.id}
              type="button"
              className="scenario scenario--motion scenario--circular"
              title={item.hint}
              onClick={() => onScenario(item.config)}
            >
              <strong>{item.tag ? `${item.tag}: ${item.label}` : item.label}</strong>
              <span>{item.hint}</span>
            </button>
          ))}
        </div>
      </section>

      {objectSliders('A', config.a, config.comparison ? 'Object A' : 'Object')}
      {config.comparison ? objectSliders('B', config.b, 'Object B') : null}

      <section className="controls__group" aria-labelledby="circular-timing-title">
        <div className="controls__group-head">
          <h4 id="circular-timing-title">Run settings</h4>
          <span>Duration 2–60 s</span>
        </div>
        <Slider
          id="circular-duration"
          label="Simulation duration"
          value={config.duration}
          min={CIRCULAR_DURATION_MIN}
          max={CIRCULAR_DURATION_MAX}
          step={1}
          unit="s"
          digits={0}
          numberInput
          hint={DURATION_HINT}
          onChange={(duration) => onChange({ duration })}
        />
      </section>

      <p className="controls__note">
        Ideal particle model on a smooth circular path: v = rω, a_c = v²/r = rω² and F_c = m a_c
        are always enforced. Changing radius, tangential speed or ω, direction, motion type, a_t,
        duration or the simulator setup resets the run. Changing mass or the control mode does not
        reset it. Preset and guided-experiment buttons load a setup and start it at once. Angular
        speed is limited to the range that keeps v between 0.1 and 30 m/s. Centripetal force is the
        net inward force, not a separate kind of force.
      </p>
    </div>
  );
}
