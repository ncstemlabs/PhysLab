import type { CSSProperties, ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  ariaLabel?: string;
  disabled?: boolean;
  title?: string;
  /** Keyboard shortcut in aria-keyshortcuts syntax, for example "Space" or "R". */
  keyshortcuts?: string;
}

export function Button({
  children,
  onClick,
  variant = 'secondary',
  ariaLabel,
  disabled = false,
  title,
  keyshortcuts,
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`btn btn--${variant}`}
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      title={title}
      aria-keyshortcuts={keyshortcuts}
    >
      {children}
    </button>
  );
}

interface SliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  digits?: number;
  hint?: string;
  tip?: string;
  onChange: (value: number) => void;
}

export function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  digits = 2,
  hint,
  tip,
  onChange,
}: SliderProps) {
  const percent = ((value - min) / (max - min)) * 100;
  const fill = { '--fill': `${Math.max(0, Math.min(100, percent))}%` } as CSSProperties;
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="control">
      <div className="control__head">
        <span className="control__label-wrap">
          <label className="control__label" htmlFor={id}>
            {label}
          </label>
          {tip ? <InfoTip text={tip} /> : null}
        </span>
        <span className="control__value">
          {value.toFixed(digits)}
          <span className="control__unit">{unit}</span>
        </span>
      </div>
      <input
        id={id}
        className="slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={fill}
        aria-describedby={hintId}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint ? (
        <p className="control__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <span className="info-tip" tabIndex={0} role="note" aria-label={text}>
      <span aria-hidden="true">?</span>
      <span className="info-tip__bubble" role="tooltip">
        {text}
      </span>
    </span>
  );
}

export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
  hint?: string;
}

interface SegmentedProps<T extends string | number> {
  label?: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div className="control">
      {label ? <span className="control__label">{label}</span> : null}
      <div className="segmented" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            className={`segmented__item${option.value === value ? ' is-active' : ''}`}
            aria-pressed={option.value === value}
            title={option.hint}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface ToggleProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Toggle({ id, label, description, checked, onChange }: ToggleProps) {
  return (
    <div className="toggle">
      <div className="toggle__text">
        <label className="control__label" htmlFor={id}>
          {label}
        </label>
        {description ? <p className="control__hint">{description}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`switch${checked ? ' is-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="switch__knob" />
      </button>
    </div>
  );
}
