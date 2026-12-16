# @kalidask/ark-headless

Unstyled, accessible React building blocks for ark-design-ui. They handle behaviour (focus, keyboard, dismissal, animation lifecycles) and render no styles, so a redesign never touches logic.

## The styling contract

Every part exposes its state as `data-*` attributes; style those, not class toggles in JS:

| Attribute | Meaning |
| --- | --- |
| `data-state="open\|closed\|checked\|unchecked\|active\|inactive"` | the part's state |
| `data-disabled`, `data-highlighted` | present when true |
| `data-orientation`, `data-side` | layout hints |
| `data-part="trigger\|content\|item\|…"` | which part of a component this is (phase 2 components) |

```css
[data-part="content"][data-state="open"]   { animation: fade-in 150ms; }
[data-part="content"][data-state="closed"] { animation: fade-out 150ms; } /* Presence waits for it */
```

## Primitives (phase 1)

| Export | What it does |
| --- | --- |
| `useControllableState` | One hook for controlled (`open`) and uncontrolled (`defaultOpen`) state |
| `Slot`, `Slottable`, `Primitive.<tag>` | `asChild`: put behaviour on your own element (router `Link`, custom button) |
| `Portal` | Render outside overflow/stacking contexts; SSR-safe |
| `Presence` / `usePresence` | Keep an element mounted until its CSS exit animation/transition ends |
| `FocusScope` | Auto-focus on open, trap and loop Tab, restore focus on close |
| `DismissableLayer` | Escape / click-outside / focus-outside, correct for nested and modal layers |
| `RovingFocusGroup`, `RovingFocusItem` | One Tab stop per group; arrows, Home/End, RTL, skips disabled |
| `VisuallyHidden` | Screen-reader-only text |
| `mergeProps`, `composeEventHandlers`, `composeRefs`, `dataAttrs` | Glue for building your own parts |

Opting out of built-in behaviour is always `event.preventDefault()` in your handler:

```tsx
<DismissableLayer onDismiss={close} onPointerDownOutside={(e) => e.preventDefault()}>
  {/* stays open on outside click, still closes on Escape */}
</DismissableLayer>
```

## Example: a modal panel from primitives

```tsx
function Panel({ open, onOpenChange, children }) {
  return (
    <Presence present={open}>
      <Portal>
        <DismissableLayer disableOutsidePointerEvents onDismiss={() => onOpenChange(false)}>
          <FocusScope trapped role="dialog" aria-modal data-state={open ? "open" : "closed"}>
            {children}
          </FocusScope>
        </DismissableLayer>
      </Portal>
    </Presence>
  );
}
```

Phase 2 ships Dialog, Popover, Menu, Select, Tabs and the rest built exactly this way.
