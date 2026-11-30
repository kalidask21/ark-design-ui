# ark-design-ui

Beautifully plain, accessible components you copy into your app and own. ark-design-ui is built on shadcn/ui's **new-york** style on the **neutral** base color (Tailwind v4, OKLCH variables), with 24 components rebuilt as a dependency-free React bundle so every preview here is live. Source: github.com/kalidask21/ark-design-ui.

> Not a component library you install — a set of open-code components. The value is in the defaults: semantic color pairs, one radius, quiet shadows, a visible focus ring.

## How to use this system

- **Tokens** are the CSS variables shadcn writes into `globals.css`. Names match one-to-one (`--background`, `--primary`, `--muted-foreground`, `--radius-lg` …), so anything built here ports straight into a Tailwind project (`bg-primary`, `text-muted-foreground`, `rounded-lg`).
- **Components** live on `window.ArkUI` (React 18; `window.ShadcnUI` is kept as an alias). Load `tokens.css`, `components/bundle.css`, React, then `components/bundle.js`. Each component's card lists its props and parts.
- **Themes**: `light` and `dark`. Switch with `data-theme="dark"` on `<html>` (shadcn's equivalent is the `.dark` class).
- In a real Next.js/Vite project, use the shadcn CLI (`npx shadcn@latest add button`) and treat this system as the visual spec.

## Content fundamentals

- **Sentence case everywhere**: buttons, titles, labels, menu items ("Save changes", "Edit profile"). Title Case only for proper nouns.
- **Short and literal.** Button labels are a verb or verb + noun ("Continue", "Delete account"). Descriptions are one sentence that says what happens next ("Make changes to your profile here. Click save when you're done.").
- **Labels have no trailing colon.** Helper text sits under the field in `muted-foreground`; error text replaces it in `destructive`.
- **Destructive copy names the consequence** ("This action cannot be undone. This will permanently delete your account.").
- No emoji in UI chrome. Keyboard shortcuts are shown with `Kbd`, not inline text.

## Visual foundations

### Color: neutral first, semantic pairs

Every surface token has a matching `-foreground` token. Use them as pairs, never mix across pairs:

| Surface | Text on it | Used for |
| --- | --- | --- |
| `background` | `foreground` | the page |
| `card` / `popover` | `card-foreground` / `popover-foreground` | raised and floating surfaces |
| `primary` | `primary-foreground` | the main action, checked controls |
| `secondary` | `secondary-foreground` | secondary buttons, badges |
| `muted` | `muted-foreground` | quiet fills; `muted-foreground` is also *the* secondary text color |
| `accent` | `accent-foreground` | hover and highlighted items |
| `destructive` | white | delete, errors, `aria-invalid` |

- The palette is grayscale (OKLCH chroma 0). Color comes only from `destructive` and the five `chart-*` tokens. Don't add a brand hue to buttons unless you re-theme `primary` deliberately.
- In dark mode `primary` inverts (near-white with dark text), `border` and `input` become translucent white (10% / 15%), and form controls take an `input/30` fill.
- `chart-1…5` change hue between themes; they are for data only, never for UI state.
- Contrast: `foreground` on `background` ≈ 18:1; `muted-foreground` on `background` ≈ 4.7:1 (light) and 7:1 (dark) — fine for body text, don't go lighter.

### Type

- **Geist** for UI, **Geist Mono** for code (shadcn's site defaults; any neutral grotesk works, the system falls back to `system-ui`).
- UI text is 14px (`body-sm`); 16px is for prose. Headings are tight (`-0.025em`) and semibold, `h1` extrabold.
- Weights in use: 400, 500 (labels, buttons, table heads), 600 (titles), 800 (h1 only).

### Shape and depth

- One base radius, `--radius: 0.625rem` (10px). Controls use `radius-md` (8px), surfaces `radius-lg` (10px), cards `radius-xl` (14px), round things `radius-full`.
- **Borders do the separating, shadows stay small.** Controls get `shadow-xs`, cards `shadow-sm`, popovers `shadow-md`, dialogs `shadow-lg`. Every element defaults to the `border` color.
- Heights: controls are 36px (`h-9`), small 32px, large 40px.
- Spacing is Tailwind's 4px scale; card and dialog padding is 24px, field stacks use 8px label-to-input and 16–24px between fields.

### States

- **Focus**: `border-ring` + a 3px `ring` halo at 50% (`focus-visible` only).
- **Invalid**: `aria-invalid` → `destructive` border + 3px `destructive/20` ring.
- **Disabled**: 50% opacity, no pointer events.
- **Hover**: solid fills drop to 90% (primary, destructive) or 80% (secondary); ghost/outline gain `accent`.
- Motion is short and functional (150ms color transitions, 200ms accordion chevron, skeleton pulse); respect `prefers-reduced-motion`.

## Iconography

- **Lucide** (`lucide-react`), the shadcn default: 24px grid, 2px stroke, round caps, `currentColor`.
- Rendered at 16px inside controls (`size-4`), 14px in breadcrumbs, 12px in badges. Icons inherit text color; muted icons use `muted-foreground`.
- Icon-only buttons use `size="icon"` and must have an `aria-label`.
- The bundle exposes `ArkUI.Icon` with the few glyphs the components need (check, chevron-down, chevron-right, x, circle-alert, info); use `lucide-react` for everything else.

## Components

Actions: Button, Toggle · Forms: Input, Textarea, Label, Checkbox, Switch, RadioGroup, Select, Slider · Navigation: Tabs, Breadcrumb · Layout: Card, Accordion, Separator, Table · Feedback: Alert, Progress, Skeleton · Overlays: Tooltip, Dialog · Data display: Badge, Avatar, Kbd.

**Differences from upstream shadcn/ui.** The originals are built on Radix UI primitives and Tailwind classes; this bundle reproduces their markup states and styles in plain React + CSS (`ui-*` classes) so it runs anywhere. Select is a styled native `<select>`, Slider is a single-thumb native range, Tooltip positions with CSS rather than Floating UI, and Dialog does not trap focus. Not yet included: Dropdown Menu, Popover, Sheet, Command, Calendar, Toast (Sonner), Navigation Menu, Sidebar, Chart, Form.

## Assets

ark-design-ui has no logo yet. Use the name in plain type ("ark-design-ui", lowercase, Geist semibold) where a mark is needed.
