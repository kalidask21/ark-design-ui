/**
 * Layer stack: the single source of truth for "which overlay is on top".
 * Every dismissable layer (dialog, popover, menu, toast region…) registers here,
 * so Escape or an outside click only closes the topmost one, and nested
 * overlays behave without any coordination code in your app.
 */

export interface Layer {
  /** Stable identity for the layer. */
  readonly id: string;
  /** Layers below a modal layer ignore outside pointer events. */
  readonly modal?: boolean;
}

export interface LayerStack<L extends Layer = Layer> {
  push(layer: L): () => void;
  remove(layer: L): void;
  /** Topmost layer, or undefined when empty. */
  top(): L | undefined;
  isTop(layer: L): boolean;
  /** 0 = bottom. -1 if not in the stack. */
  indexOf(layer: L): number;
  /** Is any layer above `layer` modal? (Then `layer` must not react to outside clicks.) */
  isBlockedBelowModal(layer: L): boolean;
  /** Is any modal layer open at all? (Use for scroll lock and aria-hidden on the app.) */
  hasModal(): boolean;
  size(): number;
  subscribe(listener: () => void): () => void;
}

export function createLayerStack<L extends Layer = Layer>(): LayerStack<L> {
  let layers: L[] = [];
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const stack: LayerStack<L> = {
    push(layer) {
      layers = [...layers.filter((l) => l.id !== layer.id), layer];
      emit();
      return () => stack.remove(layer);
    },
    remove(layer) {
      const before = layers.length;
      layers = layers.filter((l) => l.id !== layer.id);
      if (layers.length !== before) emit();
    },
    top: () => layers[layers.length - 1],
    isTop: (layer) => layers[layers.length - 1]?.id === layer.id,
    indexOf: (layer) => layers.findIndex((l) => l.id === layer.id),
    isBlockedBelowModal(layer) {
      const i = stack.indexOf(layer);
      if (i < 0) return false;
      return layers.slice(i + 1).some((l) => l.modal);
    },
    hasModal: () => layers.some((l) => l.modal),
    size: () => layers.length,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return stack;
}

/** The app-wide stack used by the headless components. */
export const layerStack = createLayerStack();
