# Upstream visual references

## Current default: official docs Base Nova

The current official documentation preview defaults to **base-nova**, not New York v4: see [ComponentPreview at the pinned revision](https://github.com/shadcn-ui/ui/blob/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/components/component-preview.tsx). The July 2026 [Base UI announcement](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) confirms the documentation defaults to Base UI. The modern visual source is [style-nova.css](https://github.com/shadcn-ui/ui/blob/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/registry/styles/style-nova.css) (SHA-256 `fd9803ec398290c306b377a46a769cad0c7ff024bf6a626993c113cacc20f16e`) and the [Base UI component anatomy](https://github.com/shadcn-ui/ui/tree/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/registry/bases/base/ui).

The historical New York comparison below is **not** a current-docs acceptance test. For example Nova uses 32px default Select triggers, 28px small triggers, a 384px desktop Dialog limit, 16px Dialog padding, and a subtle ring rather than a traditional border. The modern implementation maps the official `cn-*` style definitions and component states to Kit anatomy while preserving the framework-native Ready API. No component is declared pixel-identical solely from a style property test.

### Base Nova implementation and reproducible evidence

`presetShadcn()` now uses Base Nova, and `presetShadcn({ style: "new-york" })` selects the historical New York style explicitly. System itself remains unstyled unless a consumer installs a preset. The Playground uses the same default and loads the official site's [Geist typeface](https://github.com/shadcn-ui/ui/blob/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/lib/fonts.ts) from the existing Fontsource dependency. The consumer font token remains overridable, with a system-font fallback if Geist is not loaded.

The Nova implementation separates theme tokens, form controls, collections, overlays, layout and Destyler-only extensions. The current visual baseline covers 37 selected slot cases in light/dark at 900px and 360px (148 property groups), spanning all 32 officially referenced families. The two primitive wrappers are unstyled in the upstream registry, and the Sonner fixture records its official theme variables. All 45 × 4 real framework components are also rendered separately with only the generated Nova stylesheet.

The 39 generated live registry sources (38 mapped source files and the original Textarea dependency of Combobox) have independent content hashes in `UPSTREAM-NOVA.json`. The immutable revision separately supplies the site preview configuration, style-nova.css and theme values; live registry contents are not assumed byte-identical to the pinned git revision. The actual render tests use the preserved official registry JSONs and the pinned `shadcn/tailwind.css` source (SHA-256 `4c371f7a1ff5d219ae2f7ff28bd256b4346fd546fe46fbae22092e57db2f0fae`). The state aliases are essential for Base UI Slider and Tabs orientation.

The independent test fixture installs pinned Base UI 1.6.0 and exact external dependencies under its own lockfile. Registry-generated TSX is unchanged; a Lucide icon placeholder resolver selects the declared icon and forwards SVG props. All **32 official-reference families** are exercised using real React renders in four groups: Select/Checkbox/Switch/Dialog, Field/RadioGroup/Progress/Slider/Tabs/Collapse/Avatar, Popover/HoverCard/Tooltip/Menu/Combobox/Toggle/ToggleGroup/Fieldset/Separator/Breadcrumbs/Pagination, and Calendar/Carousel/OTPInput/ScrollArea/Splitter/NavigationMenu/Label/Collapsible/AspectRatio/Toast. The groups compare **160 selected slot/theme/viewport metric groups** and real interactions, with paired screenshots.

This is deliberately not a claim of complete per-pixel or state-machine equivalence. The Kit API and native behavior are retained. Select alignment uses start/popper mode; the five overlay adapters use the source side offsets (Select/Popover/Menu/HoverCard 4px, Combobox 6px; HoverCard cross-axis 4px) while the floating engine may shift or flip to fit the viewport. Slider end geometry may differ. Calendar exposes `showOutsideDays` (defaults true) while adjacent-month dates remain nonselectable, Nova Carousel displays side arrows with safe in-bounds gutters and an accessible live status; the indicator group remains available via style overrides and the New York preset. Splitter retains a 24px accessible resize hit area while the visible divider takes only 1px of layout, and ScrollArea uses the real Kit scrollbar/thumb/corner with native fallback when unstyled. Thirteen Destyler-only families use closely related Nova input, button, chip and overlay patterns; no official one-to-one source exists for them.

```sh
node scripts/snapshot-shadcn-source.ts <registry-json-dir> <checkout>/apps/v4/registry/themes.ts <checkout>/apps/v4/app/globals.css <checkout>/apps/v4/registry/styles/style-nova.css <checkout>/apps/v4/components/component-preview.tsx
npm run build:system
node scripts/test-shadcn-source-parity.ts --nova
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --nova
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --nova --extended
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --nova --overlays
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --nova --layout
node scripts/test-system-catalog-browser.ts --nova
```

## Per-component default-state audit

The optional `--audit` mode builds the exact original registry components and
Ready React in isolated fixtures. It removes only the original fixture's
explicit Select alignment, overlay alignment, and Tooltip side overrides, so
the original component defaults are visible. Each family is isolated and
captured before and after its own interaction at 900px and 360px in light and
dark; narrow pointer interactions use touch, while HoverCard/Tooltip use
hover. Output is `artifacts/shadcn-component-audit/<group>/results.json` with
actual screenshots, bounds and interaction failures. A failure does not stop
other cases in the group. Use `--audit-family=Carousel` to recheck a family.

```sh
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --nova --audit
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --nova --extended --audit
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --nova --overlays --audit
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --nova --layout --audit
```

The audit verifies independent Checkbox/Switch pointer and keyboard state,
OTP assembled value, Carousel visible slide text, ScrollArea real wheel
scroll and Splitter actual resized panel width, among the other interactions.
It intentionally reports observed visual differences instead of asserting
pixel equivalence. At the reviewed 16f9844 UI baseline: Select's differently
aligned popup is accepted and retained; Slider track inset, Menu popup
width/focus treatment, touch-hover persistence on several controls,
NavigationMenu open indicator and panel spacing, Collapsible content gap,
and original overlay placement defaults remain review findings rather than
claimed parity. Pagination's fixture uses original anchor links versus
Ready's page state; Label's associated native input is not a Ready Field.
The 13 extension families have no original one-to-one reference and require
separate four-framework checks.

## Historical New York v4 reference

The visual reference is [shadcn/ui at 4aaea19](https://github.com/shadcn-ui/ui/tree/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/registry/new-york-v4/ui).
The [Zinc theme source](https://github.com/shadcn-ui/ui/blob/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/registry/themes.ts) supplies the light and dark OKLCH values in `src/tokens.ts`. The MIT notice is retained in `SHADCN-NOTICE.md`.

## Source-to-recipe correspondence

| Upstream source | Destyler recipe |
| --- | --- |
| select.tsx | Select |
| checkbox.tsx, switch.tsx, radio-group.tsx | Checkbox, Switch, RadioGroup |
| dialog.tsx, button.tsx | Dialog and reusable action controls |
| tabs.tsx, accordion.tsx, collapsible.tsx | Tabs, Collapse, Collapsible |
| input.tsx, input-group.tsx, input-otp.tsx, field.tsx, label.tsx | form surfaces, NumberInput, Combobox, OTPInput, Field, Fieldset, Label |
| combobox.tsx, command.tsx, dropdown-menu.tsx | Combobox and Menu |
| avatar.tsx, aspect-ratio.tsx, breadcrumb.tsx, calendar.tsx, carousel.tsx | Avatar, AspectRatio, Breadcrumbs, Calendar, Carousel |
| navigation-menu.tsx, pagination.tsx | NavigationMenu and Pagination |
| popover.tsx, hover-card.tsx, tooltip.tsx, sonner.tsx | Popover, HoverCard, Tooltip, Toast |
| progress.tsx, slider.tsx, separator.tsx, resizable.tsx, scroll-area.tsx | Progress, Slider, Separator, Splitter and ScrollArea |
| toggle.tsx, toggle-group.tsx | Toggle and ToggleGroup |

The source determines visual decisions, not the public framework API. Recipes
translate Tailwind utilities to System declarations and Kit anatomy. The React
source itself, Radix-specific DOM, and Tailwind runtime are not bundled.
Examples include the source's 32/36/40px control scale, 8px medium radius,
16px switch thumb, 512px dialog, translucent ring and separate dark input
and popover surfaces. The ready API still supports labels, descriptions,
validation, semantic sizes and native refs; custom size/variant extensions,
scope/portal positioning and accessible hit areas are explicit adaptations. Dialog retains its close label as the accessible name of the source-style cross icon, with a larger invisible hit area. High contrast preferences keep a visible system-color focus outline.
Destyler-only components such as Signature, Timer, QRCode, Steps and related
controls have no one-to-one New York equivalent; they reuse design tokens and
the closest source-derived visual patterns rather than claiming exact parity.

## Reproducible source baseline

`UPSTREAM.json` is a static snapshot extracted from 38 official registry
files, the official Zinc theme and global radius definitions. It records the
immutable revision and each source file's SHA-256, literal class names and
data-slot mappings. It maps all 45 Destyler component families: 32 have an
upstream reference and 13 are Destyler-only extensions. Reference does not
mean every slot is identical; differing primitive anatomy, accessibility,
public sizes and behavior must remain explicit.

Regenerate from a verified checkout at the stated revision:

```sh
node scripts/snapshot-shadcn-source.ts <checkout>/apps/v4/registry/new-york-v4/ui <checkout>/apps/v4/registry/themes.ts <checkout>/apps/v4/app/globals.css
```

The source comparison test compiles the actual extracted classes with
Tailwind and compares Chromium computed CSS with System's generated styles,
using equivalent semantic state and slot anatomy. All 32 reference families
have an explicit baseline: 30 have selected style/geometry comparisons
(37 slot cases, each exercised in light and dark at 900px and 360px), while
AspectRatio and Collapsible have no classes in the original primitive
wrapper. Sonner is checked for its official theme variables rather than its
external library's DOM/styles. The test enforces complete reference-family
coverage. It is a visual CSS fixture, not a rendering of Radix/Base UI itself
or proof of pixel parity for every slot, state, icon and motion;
real four-framework component behavior is tested separately.

Specific adaptations retained: Kit's Select popper instead of Radix
item-aligned positioning, trigger-sized content, accessible labels and
keyboard focus; Switch thumb travel in RTL; Dialog positioner and accessible
close hit area. Entry animations are adapted to Kit's mounted/hidden
lifecycle and respect reduced motion. Separator uses a 1px border for the
same visible line; ScrollArea and Splitter preserve native sizing and
accessible handle hit targets. Carousel controls remain reachable inside
the Ready component rather than being positioned outside its bounds.
Toggle's solid variant is a Destyler extension to the official outline
source pattern; the group uses contiguous outline items. No Tailwind dependency or bundled
CSS is installed by this preset for consumers.


## Actual upstream React comparison

The optional reference harness builds the original pinned Select, Checkbox,
Switch and Dialog (and their Button dependency) without changing those
TSX sources. It installs their exact test-only dependencies from a separate
lockfile, compiles the extracted classes and official Zinc theme with Tailwind
and tw-animate-css, and compares the actual Ready React component alongside.
It verifies selection, checkbox/switch activation, dialog open and Escape,
and 28 selected slot/theme/viewport metric groups (including the actual Button). It saves paired screenshots
for visual inspection, including open Select and Dialog. The user application
layout, Radix/Kit focus placement, approximate CSS icons and untested animation
states are not assumed identical.

With the pinned checkout available:

```sh
npm run build:system
node scripts/test-shadcn-real-reference.ts <checkout>/apps/v4/registry/new-york-v4/ui
```

The isolated comparison builds are ignored artifacts; they do not change the
root package lock, consumer dependencies or Storybook CSS-engine demos.
