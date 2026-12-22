import { Children, type ReactNode, useId } from "react";
import { CheckIcon, ChevronRightIcon } from "./icons.js";

export interface NumberRowProps { readonly label: string; readonly children: ReactNode }
/** Two or three NumberFields across a phone, each with its unit at the top of its box. */
export function NumberRow({ label, children }: NumberRowProps) {
  return <div aria-label={label} className="bf-number-row" data-count={Children.count(children)} role="group">{children}</div>;
}

export interface SelectOption { readonly value: string; readonly label: string; readonly disabled?: boolean }
export interface SelectFieldProps {
  readonly label: string; readonly value: string; readonly options: readonly SelectOption[];
  readonly onChange?: (value: string) => void; readonly hint?: ReactNode; readonly disabled?: boolean;
  /** Keeps the label for a screen reader alone, where a heading or the row already names the list. */
  readonly labelHidden?: boolean;
  /** A button beside the list, for example an IconButton that adds to it. */
  readonly action?: ReactNode;
}
/** The device's own list, in the shared frame. */
export function SelectField({ label, value, options, onChange, hint, disabled, labelHidden = false, action }: SelectFieldProps) {
  const id = useId();
  return (
    <div className="bf-field">
      <label className={labelHidden ? "bf-sr-only" : "bf-field__label"} htmlFor={id}><span>{label}</span></label>
      <div className="bf-select-row"><div className="bf-select">
        <select aria-describedby={hint ? `${id}-hint` : undefined} className="bf-text-input" disabled={disabled} id={id} onChange={(event) => onChange?.(event.target.value)} value={value}>
          {options.map((option) => <option disabled={option.disabled} key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <ChevronRightIcon className="bf-icon bf-select__chevron" />
      </div>{action}</div>
      {hint && <p className="bf-field__hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

export interface CheckboxProps { readonly label: string; readonly description?: ReactNode; readonly checked: boolean; readonly onChange?: (checked: boolean) => void; readonly disabled?: boolean }
/** One of several things that can be picked together. */
export function Checkbox({ label, description, checked, onChange, disabled }: CheckboxProps) {
  const id = useId();
  return (
    <label className="bf-check" data-disabled={disabled ? "" : undefined}>
      <input aria-describedby={description ? `${id}-d` : undefined} aria-labelledby={`${id}-l`} checked={checked} className="bf-choice__input" disabled={disabled} onChange={(event) => onChange?.(event.target.checked)} type="checkbox" />
      <span aria-hidden="true" className="bf-check__box" data-on={checked ? "" : undefined}>{checked && <CheckIcon />}</span>
      <span className="bf-toggle__text"><span className="bf-toggle__label" id={`${id}-l`}>{label}</span>{description && <span className="bf-toggle__description" id={`${id}-d`}>{description}</span>}</span>
    </label>
  );
}

export interface SliderProps {
  readonly label: string; readonly value: number; readonly min: number; readonly max: number; readonly step?: number;
  /** The value as it is read, with its unit. */
  readonly display: string; readonly onChange?: (value: number) => void; readonly hint?: ReactNode; readonly disabled?: boolean;
}
/** A value to try, never one to record. The number is always written beside the label. */
export function Slider({ label, value, min, max, step = 1, display, onChange, hint, disabled }: SliderProps) {
  const id = useId();
  return (
    <div className="bf-field">
      <div className="bf-slider__head"><label className="bf-field__label" htmlFor={id}><span>{label}</span></label><output className="bf-reading bf-slider__value" htmlFor={id}>{display}</output></div>
      <input aria-describedby={hint ? `${id}-hint` : undefined} aria-valuetext={display} className="bf-slider" disabled={disabled} id={id} max={max} min={min} onChange={(event) => onChange?.(Number(event.target.value))} step={step} type="range" value={value} />
      {hint && <p className="bf-field__hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}
