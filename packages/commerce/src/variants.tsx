import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, RovingFocusGroup, RovingFocusItem, type RovingFocusGroupProps, useControllableState, composeEventHandlers } from "@kalidask/ark-headless";

/* ---------- model ---------- */
export interface ProductOption {
  /** "Color", "Size" */
  name: string;
  values: string[];
}
export interface ProductVariant {
  id: string;
  /** { Color: "Signal yellow", Size: "M" } */
  options: Record<string, string>;
  /** Units in stock; 0 means sold out. Omit for "always available". */
  stock?: number;
  price?: number;
  compareAt?: number | null;
}
export type VariantSelection = Record<string, string | undefined>;

export interface UseVariantSelectionOptions {
  options: ProductOption[];
  variants: ProductVariant[];
  selected?: VariantSelection;
  defaultSelected?: VariantSelection;
  onSelectedChange?: (s: VariantSelection) => void;
}

const inStock = (v: ProductVariant) => v.stock === undefined || v.stock > 0;
const matches = (v: ProductVariant, s: VariantSelection, skip?: string) =>
  Object.entries(s).every(([k, val]) => k === skip || val === undefined || v.options[k] === val);

/**
 * Variant selection logic, usable on its own: which variant is chosen, and which
 * values are still buyable given the other choices ("XL is sold out in Kelp").
 */
export function useVariantSelection({ options, variants, selected: selectedProp, defaultSelected = {}, onSelectedChange }: UseVariantSelectionOptions) {
  const [selected, setSelected] = useControllableState<VariantSelection>({ prop: selectedProp, defaultProp: defaultSelected, onChange: onSelectedChange });
  const select = React.useCallback((name: string, value: string) => setSelected((s) => ({ ...s, [name]: value })), [setSelected]);
  const isComplete = options.every((o) => selected[o.name] !== undefined);
  const variant = isComplete ? variants.find((v) => matches(v, selected)) : undefined;
  /** Is there a variant in stock with this value, keeping the other selected values? */
  const isAvailable = React.useCallback(
    (name: string, value: string) => variants.some((v) => v.options[name] === value && matches(v, selected, name) && inStock(v)),
    [variants, selected],
  );
  /** Does any variant at all exist with this value and the other choices? */
  const exists = React.useCallback((name: string, value: string) => variants.some((v) => v.options[name] === value && matches(v, selected, name)), [variants, selected]);
  const missing = options.filter((o) => selected[o.name] === undefined).map((o) => o.name);
  return { options, variants, selected, select, setSelected, variant, isComplete, isAvailable, exists, missing, available: !!variant && inStock(variant) };
}
export type VariantSelectionState = ReturnType<typeof useVariantSelection>;

/* ---------- components ---------- */
const Ctx = React.createContext<VariantSelectionState | null>(null);
const OptionCtx = React.createContext<{ name: string; labelId: string; disableUnavailable: boolean } | null>(null);
const usePicker = (part: string) => {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error(`<VariantPicker.${part}> must be inside <VariantPicker.Root>`);
  return ctx;
};

export interface VariantPickerRootProps extends UseVariantSelectionOptions {
  /** Pass state from your own useVariantSelection() to read it outside the picker (price, add-to-bag). */
  state?: VariantSelectionState;
  children?: React.ReactNode;
}

/**
 * VariantPicker — colour swatches, size buttons, any option. Each option is a
 * radio group (arrow keys move and select); out-of-stock values stay visible
 * and get [data-unavailable] so you can strike them through.
 */
export function VariantPickerRoot({ state, children, ...opts }: VariantPickerRootProps) {
  const own = useVariantSelection(opts);
  return <Ctx.Provider value={state ?? own}>{children}</Ctx.Provider>;
}
function VariantPickerStateRoot({ state, children }: { state: VariantSelectionState; children?: React.ReactNode }) {
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export interface VariantPickerOptionProps extends PrimitivePropsWithRef<"div"> {
  name: string;
  /** Make sold-out values unfocusable and unselectable. Default false: they can be picked and show "Sold out". */
  disableUnavailable?: boolean;
}
export const VariantPickerOption = React.forwardRef<HTMLDivElement, VariantPickerOptionProps>(function VariantPickerOption({ name, disableUnavailable = false, ...props }, ref) {
  usePicker("Option");
  const labelId = React.useId();
  return (
    <OptionCtx.Provider value={{ name, labelId, disableUnavailable }}>
      <Primitive.div data-part="option" data-option={name} {...props} ref={ref} />
    </OptionCtx.Provider>
  );
});

/** The option's visible name; also labels the radio group. */
export const VariantPickerLabel = React.forwardRef<HTMLSpanElement, PrimitivePropsWithRef<"span">>(function VariantPickerLabel(props, ref) {
  const opt = React.useContext(OptionCtx)!;
  return <Primitive.span id={opt.labelId} data-part="label" {...props} ref={ref} />;
});

/** The selected value's name, e.g. next to "Color:". */
export function VariantPickerSelectedValue({ placeholder = null }: { placeholder?: React.ReactNode }) {
  const ctx = usePicker("SelectedValue");
  const opt = React.useContext(OptionCtx)!;
  return <>{ctx.selected[opt.name] ?? placeholder}</>;
}

export const VariantPickerValues = React.forwardRef<HTMLDivElement, RovingFocusGroupProps>(function VariantPickerValues(props, ref) {
  const opt = React.useContext(OptionCtx);
  if (!opt) throw new Error("<VariantPicker.Values> must be inside <VariantPicker.Option>");
  return <RovingFocusGroup role="radiogroup" aria-labelledby={opt.labelId} orientation="both" data-part="values" {...props} ref={ref} />;
});

export interface VariantPickerValueProps extends PrimitivePropsWithRef<"button"> {
  value: string;
}
export const VariantPickerValue = React.forwardRef<HTMLButtonElement, VariantPickerValueProps>(function VariantPickerValue({ value, ...props }, ref) {
  const ctx = usePicker("Value");
  const opt = React.useContext(OptionCtx)!;
  const checked = ctx.selected[opt.name] === value;
  const available = ctx.isAvailable(opt.name, value);
  const disabled = opt.disableUnavailable && !available;
  const keyboard = React.useRef(false);
  return (
    <RovingFocusItem asChild active={checked} focusable={!disabled}>
      <Primitive.button
        type="button"
        role="radio"
        aria-checked={checked}
        aria-disabled={disabled || undefined}
        data-part="value"
        data-state={checked ? "checked" : "unchecked"}
        data-unavailable={available ? undefined : ""}
        data-value={value}
        {...props}
        ref={ref}
        onKeyDown={composeEventHandlers(props.onKeyDown, (e: React.KeyboardEvent) => {
          keyboard.current = e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End";
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            if (!disabled) ctx.select(opt.name, value);
          }
        })}
        onFocus={composeEventHandlers(props.onFocus, (e: React.FocusEvent<HTMLButtonElement>) => {
          // Radio pattern: arrow keys select as they move. Tabbing in doesn't.
          const from = e.relatedTarget as HTMLElement | null;
          const sibling = from?.getAttribute("data-part") === "value" && from.closest('[role="radiogroup"]') === e.currentTarget.closest('[role="radiogroup"]');
          if (sibling && !disabled) ctx.select(opt.name, value);
        })}
        onClick={composeEventHandlers(props.onClick, () => {
          if (!disabled) ctx.select(opt.name, value);
        })}
      />
    </RovingFocusItem>
  );
});

export const useVariantPicker = () => usePicker("useVariantPicker");

export const VariantPicker = {
  Root: VariantPickerRoot,
  Provider: VariantPickerStateRoot,
  Option: VariantPickerOption,
  Label: VariantPickerLabel,
  SelectedValue: VariantPickerSelectedValue,
  Values: VariantPickerValues,
  Value: VariantPickerValue,
};
