# Button
Displays a button or a component that looks like a button.

**Use** `default` for the one primary action in a view, `secondary` or `outline` for the rest, `ghost` in toolbars and dense rows, `link` inline in text, `destructive` only for irreversible actions (delete, revoke).

- Sizes: `sm` 32px, `default` 36px, `lg` 40px, `icon` 36×36 square (always give it an `aria-label`).
- Icons are 16px Lucide icons placed as children; the button sets an 8px gap.
- Pass `href` to render an anchor with button styling (shadcn's `asChild` + `<Link>` pattern).
- Disabled state is 50% opacity with pointer events off.

The consumer provides the label text and any icon.
