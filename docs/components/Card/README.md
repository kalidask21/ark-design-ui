# Card
Displays a card with header, content, and footer.

`card` surface, 1px `border`, `radius-xl` (14px), `shadow-sm`, 24px vertical padding and 24px gap between parts; each part pads 24px horizontally.

- Parts: `CardHeader` (`CardTitle`, `CardDescription`, optional `CardAction` pinned top-right), `CardContent`, `CardFooter`.
- Title is 16px semibold `leading-none`; description 14px `muted-foreground`.
- Don't nest cards; use a `Separator` or a muted panel inside instead.
