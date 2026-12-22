import { Children, type ReactNode, type Ref, useId, useLayoutEffect, useRef } from "react";
import { CheckIcon, ChevronRightIcon, PartlyIcon } from "./icons.js";

export interface NumberRowProps { readonly label: string; readonly children: ReactNode }
/**
 * Two or three NumberFields across a phone, each with its unit at the top of its box. A long number
 * gets smaller digits. When even those don't fit, the fields stand one below the other, because a
 * number with its end cut off reads as another number.
 */
export function NumberRow({ label, children }: NumberRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const fit = () => {
      row.removeAttribute("data-stacked");
      const cut = Array.from(row.querySelectorAll<HTMLInputElement>(".bf-number__input")).some((input) => input.scrollWidth > input.clientWidth);
      if (cut) row.setAttribute("data-stacked", "");
    };
    fit();
    let width = row.clientWidth;
    const watcher = new ResizeObserver(() => {
      if (row.clientWidth === width) return;
      width = row.clientWidth;
      fit();
    });
    watcher.observe(row);
    return () => watcher.disconnect();
  });
  return <div aria-label={label} className="bf-number-row" data-count={Children.count(children)} ref={rowRef} role="group">{children}</div>;
}

export interface SelectOption { readonly value: string; readonly label: string; readonly disabled?: boolean }
export interface SelectFieldProps {
  readonly label: string; readonly value: string; readonly options: readonly SelectOption[];
  readonly onChange?: (value: string) => void; readonly hint?: ReactNode; readonly disabled?: boolean;
  /** Keeps the label for a screen reader alone, where a heading or the row already names the list. */
  readonly labelHidden?: boolean;
  /** The whole name for a screen reader, where the visible label needs the page around it. Start it with the visible label, for voice control. */
  readonly spokenLabel?: string;
  /** What is wrong with the choice, under the list. */
  readonly error?: ReactNode;
  /** "alert" (the default) frames the list in red; "caution" in dashed violet, for a choice refused where nothing failed. */
  readonly errorTone?: "alert" | "caution";
  readonly ref?: Ref<HTMLSelectElement>;
  /** A button beside the list, for example an IconButton that adds to it. */
  readonly action?: ReactNode;
}
/** The device's own list, in the shared frame. */
export function SelectField({ label, value, options, onChange, hint, disabled, labelHidden = false, action, spokenLabel, error, errorTone = "alert", ref }: SelectFieldProps) {
  const id = useId();
  const about = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="bf-field" data-invalid={error ? errorTone : undefined}>
      <label className={labelHidden ? "bf-sr-only" : "bf-field__label"} htmlFor={id}><span>{label}</span></label>
      <div className="bf-select-row"><div className="bf-select">
        <select aria-describedby={about} aria-invalid={error ? true : undefined} aria-label={spokenLabel} className="bf-text-input" disabled={disabled} id={id} onChange={(event) => onChange?.(event.target.value)} ref={ref} value={value}>
          {options.map((option) => <option disabled={option.disabled} key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <ChevronRightIcon className="bf-icon bf-select__chevron" />
      </div>{action}</div>
      {hint && <p className="bf-field__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <div className="bf-field__flag" id={`${id}-error`}>{error}</div>}
    </div>
  );
}

export interface CheckboxProps { readonly label: string; readonly description?: ReactNode; readonly checked: boolean; readonly onChange?: (checked: boolean) => void; readonly disabled?: boolean;
  /** Some of what it stands for is picked, and not all. A press picks or clears everything, as `onChange` says. */
  readonly partly?: boolean;
  /** The whole name for a screen reader, where the visible label needs the page around it. Start it with the visible label, for voice control. */
  readonly spokenLabel?: string;
}
/** One of several things that can be picked together. */
export function Checkbox({ label, description, checked, onChange, disabled, partly = false, spokenLabel }: CheckboxProps) {
  const id = useId();
  return (
    <label className="bf-check" data-disabled={disabled ? "" : undefined}>
      <input aria-describedby={description ? `${id}-d` : undefined} aria-label={spokenLabel} aria-labelledby={spokenLabel === undefined ? `${id}-l` : undefined} checked={checked} className="bf-choice__input" disabled={disabled} onChange={(event) => onChange?.(event.target.checked)} ref={(input) => { if (input) input.indeterminate = partly; }} type="checkbox" />
      <span aria-hidden="true" className="bf-check__box" data-on={checked || partly ? "" : undefined}>{partly ? <PartlyIcon /> : checked && <CheckIcon />}</span>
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
