# @kalidask/ark-retaillens

The RetailLens catalog UI, built on ark-design-ui conventions: semantic surface/foreground tokens, borders that separate, small shadows and one focus ring. Each retailer theme changes only `--primary` and the control shape (pill for Walmart, square for Amazon, soft for Target). Retailer marks identify the selector only; no affiliation is implied.

```tsx
import '@kalidask/ark-retaillens/styles.css';
import { ProductCard, SearchBox, FilterBar, RetailerSwitch, Chat, PreferencesDrawer } from '@kalidask/ark-retaillens';

<div className="app" data-theme="walmart">…</div>
```

Components are presentational and controlled. Data loading, search dispatch and voice capture belong to the app. `ProductCard`'s `renderRelated` slot renders while details are open, so the app can load pairings lazily.

Stories live in `apps/storybook/src/retaillens` (Storybook section **RetailLens**, retailer toolbar). Unit tests run with the root `pnpm test`.

## Shipping to RetailLens

RetailLens installs a pinned tarball rather than a registry package:

```bash
pnpm --filter @kalidask/ark-retaillens run vendor   # build + pack into ../app.retaillense.ai/retaillens-web/vendor
```

Bump `version` here for every UI change, then update the `file:vendor/…` dependency in retaillens-web.
