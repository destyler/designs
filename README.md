# Destyler Designs

A library of ready-to-use styled components for **React, Vue, Solid and Svelte**, built on the unstyled Destyler Kit primitives. Designs owns composition, defaults, accessibility conventions and styling; Kit/Core own reusable low-level behavior.

## Use the component library

The current Destyler UI candidate contains 45 consumer component families, using the four published `@destyler-kit/*@0.0.9` primitive adapters (Core 0.3.7). Build four independently named private previews with `npm run build:ui`. They are not published yet; the older `@destyler-ui/*@0.0.7` on npm remains headless. To try the exact candidate, follow the [Destyler UI quickstart](docs/ui-quickstart.md).

```tsx
import { Select } from '@destyler-ui/react'
import '@destyler-ui/react/theme.css'

<Select label="Workspace" options={[
  { label: 'Personal', value: 'personal' },
  { label: 'Studio', value: 'studio' },
]} defaultValue="studio" size="sm"
  slotProps={{ trigger: { className: 'workspace-trigger' } }} />
```

Use the corresponding framework entry for Vue, Solid or Svelte. The shared internal API separates behavior/defaults, named visual slots and theme recipe variants; framework adapters manage their own native rendering and reactive lifecycle.

- [Component API and scope](docs/ready-component-api-architecture.md)
- [Component inventory and acceptance gates](docs/ready-component-coverage.md)
- [Package usage and supported component contracts](packages/ready/README.md)
- [Theme customization and limitations](packages/ready/THEMING.md)
- [Current release-readiness gates](docs/ready-product-release-readiness.md)

## Development and acceptance

```sh
npm ci
npm run check:ready
npm run test:ci
node scripts/verify-ready-clean-consumers.mjs --pnpm --documented
```

Storybook and the Astro comparison are development and verification surfaces, not the library's consumer API. A green preview alone does not qualify a release; check the independent consuming projects, real browser behavior, types and SSR, accessibility and the package distribution policy.

## Historical experiments and comparison gallery

The sections below document the prior CSS-only and comparison proof of concept. They are retained for reproducibility and describe that historical surface, not the current Ready product contract.

### Historical component comparison

A separate design layer for **real, unstyled Destyler UI components**. This repository does not add styles to `destyler/kit` or the underlying state machines.

## Run the Astro comparison

```sh
npm ci
npm run build
npm run preview
```

Open the printed URL. Astro 5 owns the document, site navigation and static generation. A server-rendered React island handles the comparison controls. The root page shows the **original shadcn/ui reference at the top**, followed by **four real Destyler implementations: React, Vue, Solid and Svelte**. Switch and Dialog are the two CSS-only integrations. Their native data attributes select the design; consumers do not bind generated classes.

- Each canvas shows only the selected component: a single Switch, or an Open dialog trigger and its actual modal. No notification cards, settings forms, or status summaries.
- The comparison workspace runs flush from the sidebar to the viewport edge. Desktop implementations share a continuous two-column grid with single-pixel dividers; below 860px they stack without gutters, with the reference first. Text retains its reading inset. Mixed Preview/Code rows keep their borders and captions aligned.
- Each framework card owns its own Preview/Code tabs. Code replaces only that card's preview; the other four previews stay visible. Returning to Preview preserves the mounted component state.
- Each of the five previews has an independent light/dark control. The controls above the reference can change all five together.
- Code defaults to the actual selected `SwitchExample` or `DialogExample` source for that framework. These files are also imported and rendered by Preview. The other component and the iframe bridge are not included.
- Two filename tabs expose the component and distributed `styles.css`. Every React, Vue, Solid and Svelte example imports the package CSS directly, so there is no separate `styles.ts` import file or tab. All tabs have syntax highlighting, exact source copying, paths and keyboard navigation. Package CSS is labelled and downloadable; tracked sources link to GitHub. There are no host-layout or message-bridge tabs.
- Changing the selected component updates all five previews and resets each source to its component file, while preserving each card's Preview/Code selection.
- All five previews use same-origin iframes to isolate their runtimes and CSS. The original reference has its own document and Tailwind entry with pinned Zinc tokens and the upstream base reset; it never imports the documentation shell or Destyler styles. Its document-root theme covers Radix portals, and the native close icon is preserved. Dialogs open within their own canvas. Messages validate both origin and source.
- Component URLs are `/#switch` and `/#dialog`; browser Back/Forward restores the selected component.

Use `build` + `preview` to run the complete production site, including preserved examples. `npm run dev` prebuilds the preserved experiments and CSS-only consumers, then starts Astro with hot reload for the host. Current consumer files are rebuilt by `npm run build:css-consumers`; use individual consumer dev commands in `examples/css-only/README.md` for component hot reload. The root `index.html` is only a legacy-server landing page and is not the production entry.

## Preserved examples

The earlier React/Vue comparison remains at `/examples/shadcn/`, including Checkbox, Tabs and Settings. Its older Tailwind source inspector is separate from the new four-framework style package.

The original style-engine proof remains at `/vanilla-extract/{react,vue,solid,svelte}/`. It compares the precompiled vanilla-extract package with existing Tailwind recipes and exercises theme tokens, explicit overrides and UnoCSS. It is preserved as an earlier experiment, not the current documentation consumer. The component documentation now embeds `/css-only/{react,vue,solid,svelte}/?showcase=1`; those consumers require only their framework plugin and one CSS import.

Nothing is persisted or sent. Astro statically server-renders the site and original reference; the isolated four-framework consumers hydrate or mount their real primitives in the browser. This is not a released component distribution.

## Where the design comes from

The source is pinned to shadcn/ui commit `4aaea19d9cff3e0908e12a8c1d504b8c5ec34610` (2026-11-02). `vendor/shadcn/` preserves seven exact component source files, canonical theme definitions and the complete MIT license. `docs/shadcn-sources.json` records source URLs and SHA-256 values.

`npm run sync:shadcn` extracts default-variant class recipes from those files and the exact Zinc token values for the earlier React/Vue recipe comparison. The current four-framework CSS-only package adapts the same native design values to `data-scope`, `data-part` and state selectors. The reference imports the unmodified source, using build aliases for the upstream utility and button imports.

Adaptation is explicit and limited:

- Tabs: Radix `data-state="active"` → Destyler `data-selected`.
- Checkbox/Switch controls: focus-visible, disabled and invalid pseudo/ARIA selectors → corresponding Destyler data attributes, because the actual focusable input is hidden while the visual control is a separate part.
- Label disabled peers: native `peer-disabled` → `peer-data-[disabled]`.
- Switch hidden inputs explicitly receive `role="switch"`.
- CSS-only defaults do not require variant or styling attributes beyond those UI already emits. Optional small Switch size in the extended fixture uses an explicit `data-size="sm"`.

Colors, spacing, typography, borders, radii, shadows and transition values are extracted from the pinned source rather than invented. `public/THIRD_PARTY_NOTICES.txt` is regenerated during builds and shipped with the site.

## Checks

The 2026-11-06 dependency-upgrade candidate pins all four `@destyler-ui/*` packages to **0.0.4** and resolves the 72 installed `@destyler/*` packages to **0.3.4**. These UI packages require **Node >=22.22.3**. The existing Switch/Dialog page and preserved examples are unchanged. See [the dated upgrade verification](docs/ui-0.0.4-upgrade-verification.md) for the exact scope, checks and remaining browser limits.

```sh
npm test                 # Source hash/recipe/token contracts and legacy tests
npm run check            # JavaScript syntax
npm run check:types      # React/TypeScript, Vue, Solid and Svelte
npm run check:astro      # Astro pages and their React island
npm run check:css-types  # Current CSS-only React/Vue/Solid/Svelte consumers
npm run test:css         # Packed CSS, native SSR/hydration and optional UnoCSS builds
npm run build            # Astro pages, preserved experiments, CSS-only consumers and notices
npm run test:dom         # Legacy Happy DOM smoke + actual Astro build-time HTML checks
npm run test:showcase:dom # Actual production Astro island hydration and controls
npm run test:showcase:rendering # Actual four-framework Showcase SSR/hydration
npm run test:showcase:browser   # Production Astro host browser regression
npm run test:http        # Legacy static-server routing checks
npm run preview          # Start built site for browser tests
npm run test:browser     # Playwright Chromium; BASE_URL/CHROMIUM_PATH optional
```

The source checks independently assert byte-identical vendor files, deterministic extraction, exact canonical Zinc tokens, allowed selector substitutions and published package imports. Happy DOM is **not a browser or visual fidelity test**. Browser evidence and limits are recorded in `docs/verification.md`. The Astro migration is recorded in `docs/astro-verification.md`; the latest documentation UX and five-panel checks are in `docs/docs-experience-verification.md`. Visual research and redesign decisions are in `docs/design-references.md`.

## Deliberately limited scope

- This is a runnable vertical slice, **not a complete shadcn port**. The original comparison covers default component variants in React and Vue. The separate Switch/Dialog proof below also covers Solid, Svelte, and SSR/hydration; a general migration CLI is not implemented.
- The earlier Tailwind examples/reference retain their own reset inside isolated documents. The current CSS-only package has no global reset: it selects Switch/Dialog anatomy in `@layer destyler`. Its import opts all matching anatomy in that document into this design.
- Every current preview owns an iframe document theme, so body portals inherit it without style classes. Pure CSS cannot carry a local ancestor theme into a detached portal; such applications must mirror their scope or choose a portal target inside it. The earlier independent synchronizer remains a separate experiment.
- The Astro host and fixed reference use React; each Destyler consumer loads only its selected framework. Legacy examples remain separately built. The installed Destyler aggregate export also produces an upstream date-package build warning; no date component is used here.
- No npm publication, UI/core package changes, or user-computer access are part of this work.
- Current Switch/Dialog previews use the CSS-only package and class-free component sources. Only these two components are migrated; no whole-library or pixel-perfect browser-parity claim is made. See `docs/css-only-integration-verification.md` for verification and remaining browser limits.

## CSS-only package

`packages/css-only` exports only `styles.css`, with no runtime or peer dependencies. Add `import '@destyler/designs-css-only-poc/styles.css'` alongside the existing headless UI imports. All current documentation examples use this contract. See [package contract](packages/css-only/README.md), [consumers](examples/css-only/README.md) and [integration verification](docs/css-only-integration-verification.md).

The source editor's component, import and CSS tabs are the exact files used by Preview. The documentation host still uses normal layout classes; the original shadcn reference keeps its upstream Tailwind classes. Neither is a class-binding requirement for Destyler consumers.

## Earlier experiments

The original native-HTML fixture remains at `/examples/native-contract/`; its four-card playground is `/examples/scoped-themes/`. These are explicitly labelled native HTML and are not the new framework integration. The old `src/portal-theme.js` and `styles/themes.css` remain independently testable.

No repository-wide license is assigned here. The owner must select a license for original work before packaging; the upstream and dependency notices remain mandatory. `private: true` prevents accidental npm publication.

## vanilla-extract experiment

A separate Switch/Dialog-only package and standalone React/Vue/Solid/Svelte + UnoCSS consumers now live under [`packages/vanilla-extract`](packages/vanilla-extract/README.md) and [`examples/vanilla-extract`](examples/vanilla-extract/README.md). Run `npm run build` to build the Astro comparison site plus `/vanilla-extract/react/`, `/vanilla-extract/vue/`, `/vanilla-extract/solid/`, and `/vanilla-extract/svelte/`. The consumers compare the existing Tailwind recipes against precompiled vanilla-extract CSS, without either compiler plugin in their Vite config. They expose independent themes, explicit token overrides, UnoCSS overrides, and body portals.

This is an opt-in proof, not a migration or a published package. [`docs/vanilla-extract-verification.md`](docs/vanilla-extract-verification.md) distinguishes package/SSR/hydration results from actual-browser coverage.

## Storybook for Ready components

Run these commands from the repository root with Node.js 24:

```sh
npm ci
npm run storybook
```

Open [Storybook at localhost:6006](http://127.0.0.1:6006). The **Ready** group
contains 45 components, each with a React, Vue, Solid and Svelte story. Each
story mounts the corresponding public Ready implementation with that
framework's runtime. The canvas defaults to a Shadcn Zinc-inspired theme,
compiled with Tailwind CSS v4 without Preflight. Use the **Ready theme** toolbar
to switch to Default or Midnight, including on overlays. These Storybook styles
do not change the Ready package or require Tailwind in consumer projects.
Open the native Storybook **Code** panel below the canvas to view and copy
the selected framework's example, with explicit component props (no spread or
blanket binding). The built-in **Docs** page provides the implementation,
installation and compiled theme stylesheet links. The examples target the
[private Ready prototype tarball](packages/ready/README.md), not a public npm
release. To reproduce the Shadcn look, download the compiled stylesheet at `/styles/shadcn-ready.css`
from the running Storybook.
Import that exact build’s compiled `shadcn-ready.css` after the Ready base stylesheet
and apply `data-rd-theme="shadcn"` to the document element. No consumer Tailwind
installation is needed for this asset; it contains both tokens and actual component
recipes, but not the Storybook chrome. To modify the styles, see the [Tailwind entry](examples/storybook/shadcn-ready.css).
These styles are not bundled in Ready.

```sh
npm run build:storybook      # produces artifacts/storybook/
npm run check:storybook      # checks the Storybook fixtures and adapters
npm run check:storybook:source # type-checks the 180 generated usage examples
npx playwright install --only-shell chromium
npm run test:storybook:source # checks usage code, copy, and framework switching
npm run test:storybook        # strict browser check for the already-built catalog
```

The separate **Storybook build and Chromium checks** CI job checks the catalog
and attaches the static `ready-storybook` build for seven days before running
the strict browser check. To open a downloaded artifact locally, extract it
and serve the directory containing
`index.html` over HTTP (for example, `python3 -m http.server 6006 --bind 127.0.0.1`
from that directory). Nothing in this workflow deploys the catalog.

Sample inputs live in [the Storybook catalog](examples/storybook/catalog.ts) and
its fixture files. The npm dev and build scripts generate one CSF file per
component; restart the dev command after adding or removing a component.

The Ready Calendar uses the mount-time inline mode of Kit 0.0.9 (Core 0.3.7).
The strict Chromium check renders all 180 stories and separately exercises
a real inline Calendar inside Dialog in all four native runtimes, including
Escape and focus restoration. Geometry checks cover usable Calendar
navigation, unbroken Tabs labels, Tree indentation and the Toast demo button.
The Shadcn canvas shows each component directly, without a decorative card.

## Experimental styling system

See [System and installable Presets](docs/system-presets.md) for the Select and Checkbox pilot, local package builds and browser verification.
