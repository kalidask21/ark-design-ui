import * as React from "react";
import { Primitive, type PrimitivePropsWithRef, useControllableState, composeEventHandlers } from "@kalidask/ark-headless";

interface QtyCtx {
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  set: (n: number) => void;
  inputId: string;
}
const Ctx = React.createContext<QtyCtx | null>(null);
const useQty = (part: string) => {
  const c = React.useContext(Ctx);
  if (!c) throw new Error(`<QuantityStepper.${part}> must be inside <QuantityStepper.Root>`);
  return c;
};
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export interface QuantityStepperRootProps extends Omit<PrimitivePropsWithRef<"div">, "onChange" | "defaultValue"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (n: number) => void;
  min?: number;
  /** Usually the stock left. */
  max?: number;
  step?: number;
  disabled?: boolean;
}

/**
 * QuantityStepper — − [ 2 ] +. The input is a spinbutton: ↑ ↓ step, PageUp/PageDown
 * step ×10, Home/End jump to min/max; typed values are clamped when you leave the field.
 * Styling: [data-part="quantity|decrement|input|increment"], [data-disabled], buttons get disabled at the limits.
 */
export const QuantityStepperRoot = React.forwardRef<HTMLDivElement, QuantityStepperRootProps>(function QuantityStepperRoot(props, ref) {
  const { value: valueProp, defaultValue = 1, onValueChange, min = 1, max = 99, step = 1, disabled = false, ...rest } = props;
  const [value, setValue] = useControllableState({ prop: valueProp, defaultProp: defaultValue, onChange: onValueChange });
  const inputId = React.useId();
  const ctx = React.useMemo(() => ({ value, min, max, step, disabled, set: (n: number) => setValue(clamp(Math.round(n), min, max)), inputId }), [value, min, max, step, disabled, setValue, inputId]);
  return (
    <Ctx.Provider value={ctx}>
      <Primitive.div role="group" data-part="quantity" data-disabled={disabled ? "" : undefined} {...rest} ref={ref} />
    </Ctx.Provider>
  );
});

const makeStep = (dir: 1 | -1) =>
  React.forwardRef<HTMLButtonElement, PrimitivePropsWithRef<"button">>(function QuantityStep(props, ref) {
  const c = useQty(dir > 0 ? "Increment" : "Decrement");
  const atLimit = dir > 0 ? c.value >= c.max : c.value <= c.min;
  return (
    <Primitive.button
      type="button"
      tabIndex={-1}
      aria-label={dir > 0 ? "Increase quantity" : "Decrease quantity"}
      aria-controls={c.inputId}
      disabled={c.disabled || atLimit}
      data-part={dir > 0 ? "increment" : "decrement"}
      {...props}
      ref={ref}
      onClick={composeEventHandlers(props.onClick, () => c.set(c.value + dir * c.step))}
    />
  );
});
export const QuantityStepperIncrement = makeStep(1);
export const QuantityStepperDecrement = makeStep(-1);

export const QuantityStepperInput = React.forwardRef<HTMLInputElement, PrimitivePropsWithRef<"input">>(function QuantityStepperInput(props, ref) {
  const c = useQty("Input");
  const [draft, setDraft] = React.useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const n = Number.parseInt(draft, 10);
    c.set(Number.isNaN(n) ? c.value : n);
    setDraft(null);
  };
  return (
    <Primitive.input
      id={c.inputId}
      type="text"
      inputMode="numeric"
      role="spinbutton"
      aria-label="Quantity"
      aria-valuenow={c.value}
      aria-valuemin={c.min}
      aria-valuemax={c.max}
      autoComplete="off"
      disabled={c.disabled}
      data-part="input"
      {...props}
      ref={ref}
      value={draft ?? String(c.value)}
      onChange={composeEventHandlers(props.onChange, (e: React.ChangeEvent<HTMLInputElement>) => setDraft(e.target.value.replace(/[^\d]/g, "")))}
      onBlur={composeEventHandlers(props.onBlur, commit)}
      onKeyDown={composeEventHandlers(props.onKeyDown, (e: React.KeyboardEvent) => {
        const by: Record<string, number> = { ArrowUp: c.step, ArrowDown: -c.step, PageUp: c.step * 10, PageDown: -c.step * 10 };
        if (e.key in by) {
          e.preventDefault();
          setDraft(null);
          c.set(c.value + by[e.key]!);
        } else if (e.key === "Home") {
          e.preventDefault();
          c.set(c.min);
        } else if (e.key === "End") {
          e.preventDefault();
          c.set(c.max);
        } else if (e.key === "Enter") commit();
      })}
    />
  );
});

export const QuantityStepper = {
  Root: QuantityStepperRoot,
  Decrement: QuantityStepperDecrement,
  Input: QuantityStepperInput,
  Increment: QuantityStepperIncrement,
};
