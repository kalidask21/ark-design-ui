# ark-design-ui

![ark-design-ui component gallery](docs/preview.png)

Design tokens and React components based on [shadcn/ui](https://ui.shadcn.com) — **new-york** style, **neutral** base color, Tailwind v4 OKLCH variables — packaged so they run anywhere, with or without Tailwind.

- 31 color tokens × light/dark, plus type, spacing, radius and shadow scales
- 24 components: Button, Toggle, Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider, Tabs, Breadcrumb, Card, Accordion, Separator, Table, Alert, Progress, Skeleton, Tooltip, Dialog, Badge, Avatar, Kbd
- Zero dependencies beyond React 18

## Repository layout

```
packages/
  core/       @kalidask/ark-core      framework-free logic: mergeProps, focus helpers, layer stack, store
  headless/   @kalidask/ark-headless  unstyled accessible React primitives (see its README)
  layout/     @kalidask/ark-layout    unstyled site structure: header, mega menu, mobile nav, footer
  commerce/   @kalidask/ark-commerce  unstyled commerce: variants, price, gallery, carousel, cart, filters
  ui/         @kalidask/ark-ui        styled retail components + styles.css; legacy/ holds the older window.ArkUI bundle
  retaillens/ @kalidask/ark-retaillens RetailLens catalog UI: retailer themes, product card, search, filters, chat, preferences
apps/
  playground/ headless primitives demo (pnpm playground)
  storybook/  every component, pattern pages, interaction + a11y tests (pnpm storybook)
  tokens/     @kalidask/ark-tokens    tokens.json + tokens.css (light/dark)
docs/
  index.html  live component gallery with a theme toggle
  design-guidelines.md, components/<Name>/
```

## Storybook

```bash
pnpm storybook          # http://localhost:6006
pnpm build-storybook    # static build in apps/storybook/storybook-static
```

Every component has stories with controls, a play test (Interactions panel) and an axe check (Accessibility panel). **Patterns** shows full home, listing and product pages built only from the library.

## Develop

```bash
pnpm install
pnpm test        # Vitest + Testing Library + axe
pnpm typecheck
pnpm build       # ESM + CJS + .d.ts for core and headless
```

## Roadmap

1. **Phase 0–1 (done):** monorepo, core utilities, headless primitives: Slot/asChild, Portal, Presence, FocusScope, DismissableLayer, RovingFocus.
2. **Phase 2:** headless Dialog, Popover, Tooltip, Menu, real Select, Combobox, multi-thumb Slider, Tabs, Accordion, Toast.
3. **Phase 3:** screen patterns: `useResource`/`AsyncView`, `useDataView`, `await confirm()` overlay manager, `Adaptive` dialog/sheet, `Field`, command registry.
4. **Phase 4:** rebuild the 24 styled components on the headless layer.
5. **Phase 5:** keyboard tests per component, visual snapshots, Changesets publishing.

## Quick start (plain HTML)

```html
<link rel="stylesheet" href="packages/tokens/tokens.css">
<link rel="stylesheet" href="packages/ui/legacy/ark-ui.css">
<script src="https://unpkg.com/react@18.3.1/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
<script src="packages/ui/legacy/ark-ui.js"></script>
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

`packages/tokens/tokens.css` uses the same variable names as shadcn's `globals.css` (`--background`, `--primary`, `--muted-foreground`, `--radius` …). Paste it over your `:root` / `.dark` blocks, or keep using the shadcn CLI components and treat this repo as the visual spec:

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
