import * as React from "react";
import { mergeProps } from "@kalidask/ark-core";
import { composeRefs, getElementRef } from "../utils/refs";

/**
 * Slot — the `asChild` engine. Instead of rendering its own element, it merges
 * its props, handlers and ref onto its single child. That's how
 * `<Dialog.Trigger asChild><Link href="/x" /></Dialog.Trigger>` keeps your
 * router link *and* gets the trigger's behaviour and ARIA.
 */
export interface SlotProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
}

export const Slot = React.forwardRef<HTMLElement, SlotProps>(function Slot(props, forwardedRef) {
  const { children, ...slotProps } = props;
  const childArray = React.Children.toArray(children);
  const slottable = childArray.find(isSlottable);

  if (slottable) {
    // <Slot><Icon /><Slottable><a /></Slottable></Slot>: the Slottable's child is the host,
    // the siblings become its children.
    const host = (slottable as React.ReactElement<{ children?: React.ReactNode }>).props.children;
    if (!React.isValidElement(host)) return null;
    const newChildren = childArray.map((child) =>
      child === slottable ? (host.props as { children?: React.ReactNode }).children : child,
    );
    return (
      <SlotClone {...slotProps} ref={forwardedRef}>
        {React.cloneElement(host, undefined, newChildren)}
      </SlotClone>
    );
  }

  return (
    <SlotClone {...slotProps} ref={forwardedRef}>
      {children}
    </SlotClone>
  );
});

const SlotClone = React.forwardRef<HTMLElement, SlotProps>(function SlotClone(props, forwardedRef) {
  const { children, ...slotProps } = props;
  if (!React.isValidElement(children)) {
    return React.Children.count(children) > 1 ? React.Children.only(null) : null;
  }
  const childRef = getElementRef(children);
  // Slot props first, child props last: the consumer's element wins and its
  // handlers run first (and may preventDefault ours).
  const merged = mergeProps(slotProps, children.props as Record<string, unknown>);
  return React.cloneElement(children, {
    ...merged,
    ref: forwardedRef ? composeRefs(forwardedRef, childRef as React.Ref<HTMLElement>) : childRef,
  } as Record<string, unknown>);
});

/** Marks which child of a Slot is the host element when the Slot has several children. */
export function Slottable({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function isSlottable(child: React.ReactNode): child is React.ReactElement {
  return React.isValidElement(child) && child.type === Slottable;
}
