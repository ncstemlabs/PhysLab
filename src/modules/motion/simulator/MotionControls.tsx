import { SegmentedControl, Slider } from '../../../components/ui/Controls';
import {
  COMPARISON_PRESETS,
  MOTION_ACCELERATION_MAX,
  MOTION_ACCELERATION_MIN,
  MOTION_DESTINATION_MAX,
  MOTION_DESTINATION_MIN,
  MOTION_DURATION_MAX,
  MOTION_DURATION_MIN,
  MOTION_POSITION_MAX,
  MOTION_POSITION_MIN,
  MOTION_VELOCITY_MAX,
  MOTION_VELOCITY_MIN,
  SINGLE_PRESETS,
  type MotionObjectConfig,
  type MotionSimConfig,
  type ObjectId,
} from './config';

interface MotionControlsProps {
  config: MotionSimConfig;
  onChange: (patch: Partial<MotionSimConfig>) => void;
  onScenario: (config: MotionSimConfig) => void;
}

type ModeValue = 'single' | 'compare';

const X_HINT = 'Start position on the track in metres. The origin x = 0 is fixed; positive is to the right.';
const V_HINT = 'Positive initial velocity points right; negative points left. In comparison mode, each object has its own v₀.';
const A_HINT =
  'Constant acceleration. Positive points right, negative points left. It speeds the object up when velocity and acceleration have the same sign, and slows it down when they have opposite signs.';
const DURATION_HINT = 'Time limit for the run, from 1 s to 60 s. Changing it resets the simulation.';
const DESTINATION_HINT =
  'Finishing line for the destination race. It also sets the green marker on the track. Changing it does not reset the run.';

export function MotionControls({ config, onChange, onScenario }: MotionControlsProps) {
  const presets = config.comparison ? COMPARISON_PRESETS : SINGLE_PRESETS;

  const changeObject = (id: ObjectId, patch: Partial<MotionObjectConfig>) => {
    onChange(id === 'A' ? { a: { ...config.a, ...patch } } : { b: { ...config.b, ...patch } });
  };

  const objectSliders = (id: ObjectId, object: MotionObjectConfig, title: string) => {
    const prefix = `motion-${id.toLowerCase()}`;
    return (
      <section className="controls__group" aria-labelledby={`${prefix}-title`}>
        <div className="controls__group-head">
          <h4 id={`${prefix}-title`} className="motion-object-title">
            <span
              className={`motion-object-dot motion-object-dot--${id.toLowerCase()}`}
              aria-hidden="true"
            />
            {title}
          </h4>
          <span>x₀ {object.initialPosition.toFixed(1)} m</span>
        </div>
        <Slider
          id={`${prefix}-x0`}
          label="Initial position, x₀"
          value={object.initialPosition}
          min={MOTION_POSITION_MIN}
          max={MOTION_POSITION_MAX}
          step={0.5}
          unit="m"
          digits={1}
          numberInput
          hint={X_HINT}
          onChange={(initialPosition) => changeObject(id, { initialPosition })}
        />
        <Slider
          id={`${prefix}-v0`}
          label="Initial velocity, v₀"
          value={object.initialVelocity}
          min={MOTION_VELOCITY_MIN}
          max={MOTION_VELOCITY_MAX}
          step={0.5}
          unit="m/s"
          digits={1}
          numberInput
          hint={V_HINT}
          onChange={(initialVelocity) => changeObject(id, { initialVelocity })}
        />
        <Slider
          id={`${prefix}-acc`}
          label="Acceleration, a"
          value={object.acceleration}
          min={MOTION_ACCELERATION_MIN}
          max={MOTION_ACCELERATION_MAX}
          step={0.25}
          unit="m/s²"
          digits={2}
          numberInput
          hint={A_HINT}
          onChange={(acceleration) => changeObject(id, { acceleration })}
        />
      </section>
    );
  };

  return (
    <div className="controls motion-controls">
      <div className="controls__head">
        <h3>Motion controls</h3>
        <span className="controls__badge">1D kinematics · SI</span>
      </div>

      <section className="controls__group" aria-labelledby="motion-mode-title">
        <div className="controls__group-head">
          <h4 id="motion-mode-title">Track setup</h4>
          <span>{config.comparison ? 'Two objects' : 'One object'}</span>
        </div>
        <SegmentedControl<ModeValue>
          ariaLabel="Track setup"
          options={[
            { value: 'single', label: 'One object', hint: 'Run and measure one object along the track.' },
            {
              value: 'compare',
              label: 'Compare two',
              hint: 'Run objects A and B on the same track and solve where they meet.',
            },
          ]}
          value={config.comparison ? 'compare' : 'single'}
          onChange={(mode) => onChange({ comparison: mode === 'compare' })}
        />
      </section>

      <section className="controls__group" aria-labelledby="motion-presets-title">
        <div className="controls__group-head">
          <h4 id="motion-presets-title">{config.comparison ? 'Comparison presets' : 'Motion presets'}</h4>
          <span>Load and run</span>
        </div>
        <div className="scenario-grid scenario-grid--motion">
          {presets.map((item) => (
            <button
              key={item.id}
              type="button"
              className="scenario scenario--motion"
              title={item.hint}
              onClick={() => onScenario(item.config)}
            >
              <strong>{item.label}</strong>
              <span>{item.hint}</span>
            </button>
          ))}
        </div>
      </section>

      {objectSliders('A', config.a, config.comparison ? 'Object A' : 'Object')}
      {config.comparison ? objectSliders('B', config.b, 'Object B') : null}

      <section className="controls__group" aria-labelledby="motion-timing-title">
        <div className="controls__group-head">
          <h4 id="motion-timing-title">Run settings</h4>
          <span>Duration 1–60 s</span>
        </div>
        <Slider
          id="motion-duration"
          label="Simulation duration"
          value={config.duration}
          min={MOTION_DURATION_MIN}
          max={MOTION_DURATION_MAX}
          step={1}
          unit="s"
          digits={0}
          numberInput
          hint={DURATION_HINT}
          onChange={(duration) => onChange({ duration })}
        />
        {config.comparison ? (
          <Slider
            id="motion-destination"
            label="Destination position"
            value={config.destination}
            min={MOTION_DESTINATION_MIN}
            max={MOTION_DESTINATION_MAX}
            step={1}
            unit="m"
            digits={0}
            numberInput
            hint={DESTINATION_HINT}
            onChange={(destination) => onChange({ destination })}
          />
        ) : null}
      </section>

      <p className="controls__note">
        Ideal constant-acceleration model: x(t) = x₀ + v₀t + ½at², v(t) = v₀ + at and a = constant.
        Changing any starting value, the duration or the track setup resets the run; preset and
        guided-experiment buttons load a setup and start it at once.
      </p>
    </div>
  );
}
