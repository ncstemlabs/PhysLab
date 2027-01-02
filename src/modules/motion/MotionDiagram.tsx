import { useEffect, useRef, useState } from 'react';
import { Slider } from '../../components/ui/Controls';
import { formatNumber, signedFixed } from '../../lib/format';
import { positionRange } from '../../physics/motion';
import {
  activeObjectIds,
  MOTION_OBJECTS,
  objectConfigFor,
  OBJECT_A_COLOR,
  OBJECT_B_COLOR,
  type MotionSimConfig,
} from './simulator/config';
import { drawMotionDiagram, fitTrackRange, type DiagramObject } from './simulator/render';

interface MotionDiagramProps {
  config: MotionSimConfig;
}

interface PatternCard {
  id: string;
  title: string;
  text: string;
  dots: number[];
  color: string;
  turn?: number;
}

const PATTERNS: readonly PatternCard[] = [
  {
    id: 'constant',
    title: 'Constant spacing',
    text: 'Constant velocity. Each equal time interval moves the object by the same amount, so the gaps are equal. Acceleration is zero. If every dot sits on the same spot, the object is stationary.',
    dots: [14, 38, 62, 86, 110, 134, 158],
    color: '#f2b45f',
  },
  {
    id: 'increasing',
    title: 'Increasing spacing',
    text: 'Speeding up. Every interval covers more ground than the one before, so the gaps grow. Velocity and acceleration point the same way (v·a > 0).',
    dots: [12, 28, 50, 80, 118, 162],
    color: '#5b9dff',
  },
  {
    id: 'decreasing',
    title: 'Decreasing spacing',
    text: 'Slowing down. Every interval covers less ground, so the gaps shrink. Velocity and acceleration point in opposite directions (v·a < 0). If the acceleration continues, the object stops and reverses.',
    dots: [12, 52, 84, 108, 124, 134, 140],
    color: '#3fe0cf',
  },
  {
    id: 'reversed',
    title: 'Reversed spacing',
    text: 'Changing direction. The gaps shrink to nothing at the turning point, then the dots move back the other way over the same track. Velocity passes through zero at the turn.',
    dots: [14, 40, 62, 80, 94, 104, 100, 88, 70, 46, 30],
    color: '#ff8b9e',
    turn: 104,
  },
];

function PatternDots({ pattern }: { pattern: PatternCard }) {
  return (
    <svg
      className="diagram-pattern__svg"
      viewBox="0 0 176 36"
      role="img"
      aria-label={`Dot pattern: ${pattern.title.toLowerCase()}`}
    >
      <line x1="8" y1="22" x2="168" y2="22" stroke="rgba(150, 178, 208, 0.28)" strokeWidth="1" />
      {pattern.turn !== undefined ? (
        <line
          x1={pattern.turn}
          y1="7"
          x2={pattern.turn}
          y2="30"
          stroke="rgba(255, 139, 158, 0.55)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ) : null}
      {pattern.dots.map((x, index) => (
        <circle
          key={`${x}-${index}`}
          cx={x}
          cy="22"
          r="4.2"
          fill={pattern.color}
          opacity={0.45 + (index / Math.max(pattern.dots.length - 1, 1)) * 0.55}
        />
      ))}
    </svg>
  );
}

export function MotionDiagram({ config }: MotionDiagramProps) {
  const [interval, setIntervalValue] = useState(1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 760, height: 280 });

  const ids = activeObjectIds(config);
  const objects: DiagramObject[] = ids.map((id) => {
    const meta = MOTION_OBJECTS.find((item) => item.id === id) ?? MOTION_OBJECTS[0];
    return {
      id,
      label: meta.label,
      color: id === 'A' ? OBJECT_A_COLOR : OBJECT_B_COLOR,
      params: objectConfigFor(config, id),
    };
  });

  const dotCount = Math.max(1, Math.min(501, Math.floor(config.duration / interval + 1e-9) + 1));
  const lastDotTime = (dotCount - 1) * interval;
  const remainder = config.duration - lastDotTime;
  const dotWord = dotCount === 1 ? 'dot' : 'dots';

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      setSize({ width: Math.round(box.width), height: Math.round(box.height) });
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const extents = objects.map((object) => positionRange(object.params, config.duration));
    const range = fitTrackRange(extents);
    drawMotionDiagram(ctx, size.width, size.height, {
      objects,
      duration: config.duration,
      interval,
      range,
    });
  }, [config.a, config.b, config.comparison, config.duration, interval, size, objects]);

  const label = `Motion diagram. ${objects
    .map(
      (object) =>
        `${object.label} at equal time intervals of ${formatNumber(interval, 2)} seconds: ${dotCount} ${dotWord} from t = 0 to t = ${lastDotTime.toFixed(2)} seconds. Starting position ${signedFixed(object.params.initialPosition, 1)} metres, initial velocity ${signedFixed(object.params.initialVelocity, 1)} metres per second, acceleration ${signedFixed(object.params.acceleration, 1)} metres per second squared.`,
    )
    .join(' ')}`;

  return (
    <div className="motion-diagram">
      <div className="motion-diagram__layout">
        <figure className="diagram-figure">
          <div className="diagram-figure__head">
            <span>Fig. 03 · Stroboscopic position dots</span>
            <span>
              {interval.toFixed(2)} s between dots · {config.comparison ? 'two lanes' : 'one lane'}
            </span>
          </div>
          <div
            className={`diagram-canvas${config.comparison ? ' diagram-canvas--compare' : ''}`}
            ref={wrapRef}
          >
            <canvas ref={canvasRef} className="stage__canvas" role="img" aria-label={label} />
          </div>
          <figcaption>
            Dots show the object’s position at equal time steps, calculated from the current
            simulator setup. Unlike the track’s recorded history, these dots are computed for the
            whole run from the position equation, so they show the pattern before you press Play.
          </figcaption>
        </figure>

        <aside className="diagram-panel" aria-label="Motion diagram settings">
          <div className="diagram-panel__head">
            <h3>Dot interval</h3>
            <span>
              {dotCount} {dotWord} per object
            </span>
          </div>
          <Slider
            id="motion-diagram-interval"
            label="Time interval between dots"
            value={interval}
            min={0.25}
            max={2}
            step={0.25}
            unit="s"
            digits={2}
            numberInput
            hint="A shorter interval gives more dots. Equal intervals are what make the spacing pattern meaningful: equal gaps mean constant velocity, growing gaps mean speeding up, shrinking gaps mean slowing down."
            onChange={setIntervalValue}
          />
          <dl className="diagram-panel__meta">
            <div>
              <dt>First dot</dt>
              <dd>t = 0.00 s</dd>
            </div>
            <div>
              <dt>Last dot</dt>
              <dd>t = {lastDotTime.toFixed(2)} s</dd>
            </div>
            <div>
              <dt>Run duration</dt>
              <dd>{formatNumber(config.duration, 1)} s</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>Current simulator setup</dd>
            </div>
          </dl>
          {remainder > 1e-6 ? (
            <p className="diagram-panel__note">
              Dots stop at the largest multiple of {interval.toFixed(2)} s that fits inside the run.
              The last {formatNumber(remainder, 2)} s has no full interval, so the final state is
              marked only by the object on the live track and the graph playhead.
            </p>
          ) : (
            <p className="diagram-panel__note">
              The dots fill the run exactly, from t = 0 to the end at t = {formatNumber(config.duration, 2)} s.
            </p>
          )}
          <p className="diagram-panel__note">
            Change the controls in the simulator above, or load a preset or experiment, and these
            dots update at once. A stationary object puts every dot on the same spot; the dots
            overlap and look like one mark.
          </p>
        </aside>
      </div>

      <div className="diagram-patterns">
        {PATTERNS.map((pattern) => (
          <article className={`diagram-pattern diagram-pattern--${pattern.id}`} key={pattern.id}>
            <div className="diagram-pattern__head">
              <h4>{pattern.title}</h4>
            </div>
            <PatternDots pattern={pattern} />
            <p>{pattern.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
