# Dialog
A window overlaid on either the primary window or another dialog window, rendering the content underneath inert.

Black/50 overlay; centered `background` panel, `border`, `radius-lg`, 24px padding, 16px gap, `shadow-lg`, max 512px; close (X) top-right at 70% opacity.

- Parts: `Dialog` (`open` / `defaultOpen` / `onOpenChange`), `DialogTrigger`, `DialogContent` (`showCloseButton`), `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`.
- Escape and overlay click close it. Footer stacks on mobile and right-aligns from 640px with the primary action last.
- For confirmations of destructive actions shadcn uses AlertDialog (no overlay dismiss).
