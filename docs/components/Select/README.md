# Select
Displays a list of options for the user to pick from, triggered by a button.

The trigger matches shadcn's SelectTrigger: 36px (`sm` 32px), `border-input`, `shadow-xs`, chevron-down at 50% opacity.

**Note:** this bundle renders a styled *native* `<select>` so the options list is the browser's. shadcn's original uses Radix Select with a `popover` surface, `shadow-md` and a check mark on the selected item. Children are plain `<option>`s; `placeholder` adds a disabled first option; `onValueChange(value)` is called on change.
