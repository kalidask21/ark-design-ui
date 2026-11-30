# ark-design-ui

![ark-design-ui component gallery](docs/preview.png)

Design tokens and React components based on [shadcn/ui](https://ui.shadcn.com) — **new-york** style, **neutral** base color, Tailwind v4 OKLCH variables — packaged so they run anywhere, with or without Tailwind.

- 31 color tokens × light/dark, plus type, spacing, radius and shadow scales
- 24 components: Button, Toggle, Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider, Tabs, Breadcrumb, Card, Accordion, Separator, Table, Alert, Progress, Skeleton, Tooltip, Dialog, Badge, Avatar, Kbd
- Zero dependencies beyond React 18

## Repository layout

```
tokens/
  tokens.json        source of truth (colors per theme, type, spacing, radius, shadow)
  tokens.css         compiled CSS variables — :root (light) and [data-theme="dark"] / .dark
src/
  ark-ui.js          classic script → window.ArkUI (alias window.ShadcnUI)
  ark-ui.css         component styles (ui-* classes), reads tokens.css variables
  index.d.ts         prop types
docs/
  index.html         live component gallery with a theme toggle
  design-guidelines.md  color pairs, type, shape, states, iconography, content rules
  components/<Name>/README.md + preview.html
```

## Quick start (plain HTML)

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="src/ark-ui.css">
<script src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="src/ark-ui.js"></script>
<div id="app"></div>
<script>
  const { Card, CardHeader, CardTitle, CardContent, Button } = window.ArkUI;
  const h = React.createElement;
  ReactDOM.createRoot(document.getElementById('app')).render(
    h(Card, null,
      h(CardHeader, null, h(CardTitle, null, 'Hello')),
      h(CardContent, null, h(Button, null, 'Get started'))));
</script>
```

Dark mode: set `data-theme="dark"` on `<html>` (the `.dark` class also works for the tokens).

## Using the tokens in a Tailwind / shadcn project

`tokens/tokens.css` uses the same variable names as shadcn's `globals.css` (`--background`, `--primary`, `--muted-foreground`, `--radius` …). Paste it over your `:root` / `.dark` blocks, or keep using the shadcn CLI components and treat this repo as the visual spec:

```bash
npx shadcn@latest init
npx shadcn@latest add button card dialog
```

## Live preview

- **Locally:** `npm run gallery`, then open http://localhost:3000/docs/
- **GitHub Pages:** Settings → Pages → Deploy from branch `main`, folder `/ (root)`. The gallery is then at `https://kalidask21.github.io/ark-design-ui/docs/` (the root page redirects there).

## Differences from upstream shadcn/ui

The upstream components are built on Radix UI + Tailwind classes. Here they are plain React + CSS so they work without a build step. Select is a styled native `<select>`, Slider is single-thumb, Tooltip is CSS-positioned, and Dialog does not trap focus. Not yet included: Dropdown Menu, Popover, Sheet, Command, Calendar, Toast, Sidebar, Chart, Form.

## License

MIT. Derived from shadcn/ui (MIT) — see [LICENSE](LICENSE).
