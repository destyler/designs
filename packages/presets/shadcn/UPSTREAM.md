# Upstream visual references

## Pinned visual reference: Base Nova

At the pinned revision, the official documentation preview defaults to **base-nova**: see [ComponentPreview at the pinned revision](https://github.com/shadcn-ui/ui/blob/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/components/component-preview.tsx). The July 2026 [Base UI announcement](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) confirms the documentation defaults to Base UI. The modern visual source is [style-nova.css](https://github.com/shadcn-ui/ui/blob/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/registry/styles/style-nova.css) (SHA-256 `fd9803ec398290c306b377a46a769cad0c7ff024bf6a626993c113cacc20f16e`) and the [Base UI component anatomy](https://github.com/shadcn-ui/ui/tree/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/registry/bases/base/ui).

For example, the pinned reference uses 32px default Select triggers, 28px small triggers, a 384px desktop Dialog limit, 16px Dialog padding, and a subtle ring rather than a traditional border. The modern implementation maps the official `cn-*` style definitions and component states to Kit anatomy while preserving the framework-native Ready API. No component is declared pixel-identical solely from a style property test.

### Base Nova implementation and reproducible evidence

`presetShadcn()` provides one visual style with no style-selection option. System itself remains unstyled unless a consumer installs a preset. The Playground uses the same default and loads the official site's [Geist typeface](https://github.com/shadcn-ui/ui/blob/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/lib/fonts.ts) from the existing Fontsource dependency. The consumer font token remains overridable, with a system-font fallback if Geist is not loaded.

The implementation separates shared theme tokens from each independently maintained component recipe. The current visual baseline covers 37 selected slot cases in light/dark at 900px and 360px (148 property groups), spanning the original 32 reference families. The two primitive wrappers are unstyled in the upstream registry, and the Sonner fixture records its official theme variables. All 47 × 4 real framework components are also rendered separately with only the generated Nova stylesheet.

The 39 generated live registry sources (38 mapped source files and the original Textarea dependency of Combobox) have independent content hashes in `UPSTREAM-NOVA.json`. The immutable revision separately supplies the site preview configuration, style-nova.css and theme values; live registry contents are not assumed byte-identical to the pinned git revision. The actual render tests use the preserved official registry JSONs and the pinned `shadcn/tailwind.css` source (SHA-256 `4c371f7a1ff5d219ae2f7ff28bd256b4346fd546fe46fbae22092e57db2f0fae`). The state aliases are essential for Base UI Slider and Tabs orientation.

The independent test fixture installs pinned Base UI 1.6.0 and exact external dependencies under its own lockfile. Registry-generated TSX is unchanged; a Lucide icon placeholder resolver selects the declared icon and forwards SVG props. The original **32 official-reference families** are exercised using real React renders in four groups: Select/Checkbox/Switch/Dialog, Field/RadioGroup/Progress/Slider/Tabs/Collapse/Avatar, Popover/HoverCard/Tooltip/Menu/Combobox/Toggle/ToggleGroup/Fieldset/Separator/Breadcrumbs/Pagination, and Calendar/Carousel/OTPInput/ScrollArea/Splitter/NavigationMenu/Label/Collapsible/AspectRatio/Toast. The groups compare **160 selected slot/theme/viewport metric groups** and real interactions, with paired screenshots. AvatarGroup is separately tested with Avatar status badges and Carousel dots in all four frameworks.

This is deliberately not a claim of complete per-pixel or state-machine equivalence. The Kit API and native behavior are retained. Select alignment uses start/popper mode; the five overlay adapters use the source side offsets (Select/Popover/Menu/HoverCard 4px, Combobox 6px; HoverCard cross-axis 4px) while the floating engine may shift or flip to fit the viewport. Slider end geometry may differ. Calendar exposes `showOutsideDays` (defaults true) while adjacent-month dates remain nonselectable, Nova Carousel displays side arrows with safe in-bounds gutters and an accessible live status; the indicator group is available via the opt-in dots prop. Splitter retains a 24px accessible resize hit area while the visible divider takes only 1px of layout, and ScrollArea uses the real Kit scrollbar/thumb/corner with native fallback when unstyled. Thirteen Destyler-only families use closely related Nova input, button, chip and overlay patterns; no official one-to-one source exists for them.

```sh
node scripts/snapshot-shadcn-source.ts <registry-json-dir> <checkout>/apps/v4/registry/themes.ts <checkout>/apps/v4/app/globals.css <checkout>/apps/v4/registry/styles/style-nova.css <checkout>/apps/v4/components/component-preview.tsx
npm run build:system
node scripts/test-shadcn-source-parity.ts
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --extended
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --overlays
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --layout
node scripts/test-system-catalog-browser.ts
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
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --audit
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --extended --audit
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --overlays --audit
node scripts/test-shadcn-real-reference.ts test/fixtures/shadcn-nova-reference/registry --layout --audit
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
