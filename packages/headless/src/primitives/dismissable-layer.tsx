import * as React from "react";
import { layerStack, type Layer } from "@kalidask/ark-core";
import { Primitive, type PrimitivePropsWithRef } from "./primitive";
import { useComposedRefs } from "../utils/refs";
import { useCallbackRef } from "../utils/hooks";

export type PointerDownOutsideEvent = CustomEvent<{ originalEvent: PointerEvent | MouseEvent }>;
export type FocusOutsideEvent = CustomEvent<{ originalEvent: FocusEvent }>;

export interface DismissableLayerProps extends PrimitivePropsWithRef<"div"> {
  /** Escape pressed while this is the top layer. `preventDefault()` keeps it open. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Pointer pressed outside this layer (and outside layers stacked above it). */
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
  /** Focus moved outside this layer. */
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  /** Either outside interaction. */
  onInteractOutside?: (event: PointerDownOutsideEvent | FocusOutsideEvent) => void;
  /** Called after any of the above unless it was prevented. Usually `() => setOpen(false)`. */
  onDismiss?: () => void;
  /** Modal mode: the page underneath can't be clicked while this layer is open. */
  disableOutsidePointerEvents?: boolean;
}

interface NodeLayer extends Layer {
  node: () => HTMLElement | null;
}

/* Body pointer-events lock, shared by all modal layers. */
let lockCount = 0;
let originalBodyPointerEvents = "";
function lockBodyPointerEvents(doc: Document) {
  if (lockCount === 0) {
    originalBodyPointerEvents = doc.body.style.pointerEvents;
    doc.body.style.pointerEvents = "none";
  }
  lockCount += 1;
  return () => {
    lockCount -= 1;
    if (lockCount === 0) doc.body.style.pointerEvents = originalBodyPointerEvents;
  };
}

function isInside(layer: NodeLayer, target: Node | null): boolean {
  if (!target) return false;
  // Inside this layer, or inside any layer stacked above it (a nested popover's portal).
  const own = layer.node();
  if (own?.contains(target)) return true;
  return aboveNodes(layer).some((n) => n?.contains(target));
}

/* Layers registered above `layer`, read through the public API. */
const registered = new Map<string, NodeLayer>();
function aboveNodes(layer: NodeLayer): Array<HTMLElement | null> {
  const mine = layerStack.indexOf(layer);
  const out: Array<HTMLElement | null> = [];
  registered.forEach((l) => {
    if (layerStack.indexOf(l) > mine) out.push(l.node());
  });
  return out;
}

function useLayerSnapshot(layer: NodeLayer) {
  const get = React.useCallback(
    () => `${layerStack.hasModal() ? 1 : 0}|${layerStack.isBlockedBelowModal(layer) ? 1 : 0}`,
    [layer],
  );
  return React.useSyncExternalStore(layerStack.subscribe, get, () => "0|0");
}

/**
 * DismissableLayer — the "click outside / press Escape to close" behaviour,
 * done once and correctly for nested overlays: only the topmost layer reacts,
 * clicks inside a child popover don't close its parent, and modal layers block
 * the page behind them.
 */
export const DismissableLayer = React.forwardRef<HTMLDivElement, DismissableLayerProps>(function DismissableLayer(props, forwardedRef) {
  const {
    onEscapeKeyDown,
    onPointerDownOutside,
    onFocusOutside,
    onInteractOutside,
    onDismiss,
    disableOutsidePointerEvents = false,
    style,
    ...rest
  } = props;
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const ref = useComposedRefs(forwardedRef, nodeRef);
  const id = React.useId();
  const layer = React.useMemo<NodeLayer>(() => ({ id, modal: disableOutsidePointerEvents, node: () => nodeRef.current }), [id, disableOutsidePointerEvents]);

  const escape = useCallbackRef(onEscapeKeyDown);
  const pointerOutside = useCallbackRef(onPointerDownOutside);
  const focusOutside = useCallbackRef(onFocusOutside);
  const interactOutside = useCallbackRef(onInteractOutside);
  const dismiss = useCallbackRef(onDismiss);

  React.useEffect(() => {
    registered.set(layer.id, layer);
    const pop = layerStack.push(layer);
    return () => {
      registered.delete(layer.id);
      pop();
    };
  }, [layer]);

  React.useEffect(() => {
    if (!disableOutsidePointerEvents) return;
    return lockBodyPointerEvents(nodeRef.current?.ownerDocument ?? document);
  }, [disableOutsidePointerEvents]);

  React.useEffect(() => {
    const doc = nodeRef.current?.ownerDocument ?? document;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !layerStack.isTop(layer)) return;
      escape(event);
      if (!event.defaultPrevented) {
        event.preventDefault();
        dismiss();
      }
    };

    const onPointerDown = (event: PointerEvent | MouseEvent) => {
      if (layerStack.isBlockedBelowModal(layer)) return;
      if (isInside(layer, event.target as Node)) return;
      const custom = new CustomEvent("ark.pointerDownOutside", { cancelable: true, detail: { originalEvent: event } }) as PointerDownOutsideEvent;
      pointerOutside(custom);
      interactOutside(custom);
      if (!custom.defaultPrevented) dismiss();
    };

    const onFocusIn = (event: FocusEvent) => {
      if (layerStack.isBlockedBelowModal(layer)) return;
      if (isInside(layer, event.target as Node)) return;
      const custom = new CustomEvent("ark.focusOutside", { cancelable: true, detail: { originalEvent: event } }) as FocusOutsideEvent;
      focusOutside(custom);
      interactOutside(custom);
      if (!custom.defaultPrevented) dismiss();
    };

    doc.addEventListener("keydown", onKeyDown);
    // Defer outside listeners one tick so the click that opened the layer doesn't close it.
    const timer = window.setTimeout(() => {
      doc.addEventListener("pointerdown", onPointerDown, true);
      doc.addEventListener("focusin", onFocusIn);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      doc.removeEventListener("keydown", onKeyDown);
      doc.removeEventListener("pointerdown", onPointerDown, true);
      doc.removeEventListener("focusin", onFocusIn);
    };
  }, [layer, escape, pointerOutside, focusOutside, interactOutside, dismiss]);

  const snapshot = useLayerSnapshot(layer);
  const [anyModal, blocked] = snapshot.split("|").map((v) => v === "1");
  const pointerEvents = anyModal ? (blocked ? "none" : "auto") : undefined;

  return (
    <Primitive.div
      {...rest}
      ref={ref}
      data-ark-layer=""
      style={pointerEvents ? { pointerEvents, ...style } : style}
    />
  );
});
