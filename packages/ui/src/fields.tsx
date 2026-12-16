import * as React from "react";
import { cx } from "./cx";
import { CheckIcon, ChevronDownIcon } from "./icons";

function useFieldIds(id?: string) {
  const auto = React.useId();
  const base = id ?? auto;
  return { id: base, hint: `${base}-hint`, error: `${base}-error` };
}

interface FieldBase {
  label: React.ReactNode;
  /** Help text under the field. */
  hint?: React.ReactNode;
  /** Error message; also marks the field invalid. */
  error?: React.ReactNode;
  /** Hide the label visually (still read out). */
  hideLabel?: boolean;
}

function Messages({ ids, hint, error }: { ids: ReturnType<typeof useFieldIds>; hint?: React.ReactNode; error?: React.ReactNode }) {
  return (
    <>
      {hint ? <p id={ids.hint} className="ark-field__hint">{hint}</p> : null}
      {error ? <p id={ids.error} className="ark-field__error">{error}</p> : null}
    </>
  );
}
const describedBy = (ids: ReturnType<typeof useFieldIds>, hint?: unknown, error?: unknown) => [hint && ids.hint, error && ids.error].filter(Boolean).join(" ") || undefined;

export interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">, FieldBase {
  /** Button or icon at the end of the input (a search submit, "Show"). */
  end?: React.ReactNode;
}

/** Labelled input with hint and error. The label floats inside the field like most retail checkouts. */
export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(function TextField({ label, hint, error, hideLabel, end, id, className, ...props }, ref) {
  const ids = useFieldIds(id);
  return (
    <div className={cx("ark-field", !!error && "ark-field--invalid", className)}>
      <div className="ark-field__control">
        <input ref={ref} id={ids.id} className="ark-input" placeholder=" " aria-invalid={error ? true : undefined} aria-describedby={describedBy(ids, hint, error)} {...props} />
        <label htmlFor={ids.id} className={cx("ark-field__label", hideLabel && "ark-sr-only")}>
          {label}
        </label>
        {end ? <span className="ark-field__end">{end}</span> : null}
      </div>
      <Messages ids={ids} hint={hint} error={error} />
    </div>
  );
});

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>, FieldBase {}

/** Native select: the right control on phones, styled to match. */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, hint, error, hideLabel, id, className, children, ...props }, ref) {
  const ids = useFieldIds(id);
  return (
    <div className={cx("ark-field", "ark-field--select", !!error && "ark-field--invalid", className)}>
      <label htmlFor={ids.id} className={cx("ark-field__label ark-field__label--static", hideLabel && "ark-sr-only")}>
        {label}
      </label>
      <div className="ark-select">
        <select ref={ref} id={ids.id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(ids, hint, error)} {...props}>
          {children}
        </select>
        <ChevronDownIcon size={18} className="ark-select__chevron" />
      </div>
      <Messages ids={ids} hint={hint} error={error} />
    </div>
  );
});

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: React.ReactNode;
  /** Count after the label, as in filter lists: "Black (12)". */
  count?: number;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, count, className, ...props }, ref) {
  return (
    <label className={cx("ark-check", props.disabled && "ark-check--disabled", className)}>
      <input ref={ref} type="checkbox" className="ark-check__input" {...props} />
      <span className="ark-check__box" aria-hidden>
        <CheckIcon size={14} strokeWidth={2.5} />
      </span>
      <span className="ark-check__label">
        {label}
        {count != null ? <span className="ark-check__count"> ({count})</span> : null}
      </span>
    </label>
  );
});

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Toggle chip when set; otherwise a plain action chip. */
  selected?: boolean;
  /** Show an × and call this when pressed (active filter chips). */
  onRemove?: () => void;
}

export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(function Chip({ selected, onRemove, className, children, onClick, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected === undefined || onRemove ? undefined : selected}
      className={cx("ark-chip", selected && "ark-chip--selected", onRemove && "ark-chip--removable", className)}
      onClick={onRemove ?? onClick}
      {...props}
    >
      {children}
      {onRemove ? (
        <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden className="ark-chip__x">
          <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : null}
    </button>
  );
});
