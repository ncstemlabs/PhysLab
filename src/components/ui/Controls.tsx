import { useState, type CSSProperties, type ReactNode } from 'react';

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
  /** Optional range-input step; use "any" when the value depends on another control. */
  sliderStep?: number | 'any';
  unit: string;
  digits?: number;
  hint?: string;
  tip?: string;
  /** Show an editable number field next to the slider. */
  numberInput?: boolean;
  onChange: (value: number) => void;
}

export function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  sliderStep,
  unit,
  digits = 2,
  hint,
  tip,
  numberInput = false,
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
        {numberInput ? (
          <NumberInput
            id={`${id}-value`}
            label={label}
            value={value}
            min={min}
            max={max}
            step={step}
            unit={unit}
            digits={digits}
            onChange={onChange}
          />
        ) : (
          <span className="control__value">
            {value.toFixed(digits)}
            <span className="control__unit">{unit}</span>
          </span>
        )}
      </div>
      <input
        id={id}
        className="slider"
        type="range"
        min={min}
        max={max}
        step={sliderStep ?? step}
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

interface NumberInputProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  digits?: number;
  onChange: (value: number) => void;
}

/**
 * Compact numeric field paired with a slider. Typing is kept as a local draft
 * so incomplete values are allowed; valid numbers apply at once and clamp to
 * the slider range, and the field snaps back to the formatted value on blur.
 */
export function NumberInput({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  digits = 2,
  onChange,
}: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const parsed = draft === null || draft.trim() === '' ? null : Number(draft);
  const clamped =
    parsed !== null && Number.isFinite(parsed) && (parsed < min || parsed > max);

  const commit = (raw: string) => {
    if (raw.trim() === '') return;
    const next = Number(raw);
    if (!Number.isFinite(next)) return;
    onChange(Math.min(Math.max(next, min), max));
  };

  return (
    <span className="control__number">
      <input
        id={id}
        className={`control__input${clamped ? ' is-clamped' : ''}`}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={draft ?? value.toFixed(digits)}
        aria-label={`${label} value`}
        title={clamped ? `Allowed range: ${min} to ${max} ${unit}` : undefined}
        onFocus={() => setDraft(value.toFixed(digits))}
        onChange={(event) => {
          setDraft(event.target.value);
          commit(event.target.value);
        }}
        onBlur={(event) => {
          commit(event.target.value);
          setDraft(null);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
      />
      <span className="control__unit">{unit}</span>
    </span>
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
  /** Accessible group name when there is no visible label. */
  ariaLabel?: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string | number>({
  label,
  ariaLabel,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div className="control">
      {label ? <span className="control__label">{label}</span> : null}
      <div className="segmented" role="group" aria-label={ariaLabel ?? label}>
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
