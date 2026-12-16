// Re-export the framework-free helpers so apps need one import.
export { mergeProps, composeEventHandlers, cx, dataAttrs, getTabbables, layerStack } from "@kalidask/ark-core";

export { useControllableState, useCallbackRef, useIsomorphicLayoutEffect, usePrevious, type UseControllableStateOptions } from "./utils/hooks";
export { composeRefs, useComposedRefs } from "./utils/refs";

export { Slot, Slottable, type SlotProps } from "./primitives/slot";
export { Primitive, type PrimitivePropsWithRef } from "./primitives/primitive";
export { Portal, type PortalProps } from "./primitives/portal";
export { Presence, usePresence, type PresenceProps } from "./primitives/presence";
export { FocusScope, type FocusScopeProps } from "./primitives/focus-scope";
export {
  DismissableLayer,
  type DismissableLayerProps,
  type PointerDownOutsideEvent,
  type FocusOutsideEvent,
} from "./primitives/dismissable-layer";
export {
  RovingFocusGroup,
  RovingFocusItem,
  type RovingFocusGroupProps,
  type RovingFocusItemProps,
  type Orientation,
  type Direction,
} from "./primitives/roving-focus";
export { VisuallyHidden } from "./primitives/visually-hidden";

export { useMediaQuery, useScrollState, useInView, usePersistentState, useBodyScrollLock, useHoverIntent, type ScrollState } from "./utils/browser-hooks";
export {
  Sheet,
  SheetRoot,
  SheetTrigger,
  SheetPortal,
  SheetOverlay,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetClose,
  useSheetContext,
  type SheetRootProps,
  type SheetContentProps,
} from "./components/sheet";
