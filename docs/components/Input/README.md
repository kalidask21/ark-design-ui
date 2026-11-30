# Input
Displays a form input field or a component that looks like an input field.

36px tall, `border-input`, transparent fill (input/30 in dark), `shadow-xs`, 14px text, placeholder in `muted-foreground`.

- Pair every input with a `Label` (`htmlFor` / `id`).
- Set `aria-invalid` to show the destructive border and ring; put the error message below in 14px `destructive` text.
- Focus shows `border-ring` plus a 3px `ring/50` halo.
- Works for `type="file"`; the file button inherits the font.
