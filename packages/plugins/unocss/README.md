# @destyler-ui/unocss

This workspace is currently private and unpublished.

A native UnoCSS preset that bridges the **resolved** Destyler design tokens
to a utility theme. It does not replace UnoCSS or own recipe CSS. Use the
same exported config object for both integrations.

```ts
// uno.config.ts
import { defineConfig, presetWind4 } from "unocss"
import { presetDestyler } from "@destyler-ui/unocss"
import destylerConfig from "./destyler.config"

export default defineConfig({
  // Choose your own presets; Wind4 is only an example.
  presets: [presetWind4(), presetDestyler(destylerConfig)],
  outputToCssLayers: {
    cssLayerName: (layer) =>
      ["default", "shortcuts"].includes(layer) ? "utilities" : layer,
  },
  rules: [["my-control", { "letter-spacing": "0.03em" }]],
  shortcuts: {
    "select-trigger": "bg-primary rounded-lg my-control",
  },
  theme: {
    colors: { customaccent: "#7653df" },
  },
})
```

To override every instance of a component, enable the native directive
compiler in your Destyler configuration:

```ts
// destyler.config.ts
import { defineConfig } from '@destyler-ui/system'
import { presetShadcn } from '@destyler-ui/preset-shadcn'
import { unocssStyles } from '@destyler-ui/unocss'

export default defineConfig({
  presets: [presetShadcn()],
  plugins: [unocssStyles()],
  components: {
    select: {
      trigger: 'select-trigger hover:bg-customaccent md:w-64',
      variants: { size: { sm: { trigger: 'h-8' } } },
    },
  },
})
```

`unocssStyles()` loads the native UnoCSS configuration from the project
root. An explicit native config object or config path is also accepted.
No visual preset is required: remove the `presets: [presetShadcn()]` line
when styling all desired slots yourself. It invokes UnoCSS's own directive transformer, preserving rules, shortcuts,
variant groups, variants, themes and native preset postprocessors.
Extraction-only features such as Attributify and Tagify still work in
templates; component strings represent utility candidates, not markup.
No utility preset is installed by the bridge or compiler.

Keep the existing System integration and UnoCSS integration in the bundler
configuration. Import both virtual stylesheet entries in your app, with
System first to establish the component/utility cascade order:

```ts
import "virtual:destyler.css"
import "virtual:uno.css"
```

In a Ready component, pass UnoCSS classes normally; the same class names
also work on native HTML, Vue, Svelte, React and Solid:

```tsx
<Select
  options={options}
  slotProps={{ trigger: { className: "select-trigger" } }}
/>
```

UnoCSS still controls extraction, native static/dynamic rules, shortcuts,
variants, custom theme entries, presets and autocomplete. Install your
preferred UnoCSS utility preset separately. Mini, Wind3, Wind4 and a custom
preset without any of those presets are tested with UnoCSS 66.13.0.
The bridge returns a generic `Preset<Theme>` and never installs a preset.
A custom engine can choose `presetDestyler<MyTheme>(config)` and access
the canonical grouped token dictionary as `theme.destyler`.
Native autocomplete was tested using the real `@unocss/autocomplete`
engine, not an installed editor extension UI.
When extending the theme, use the bridge after the utility preset; UnoCSS
project-level theme values take precedence.

Destyler token paths are exposed under native theme namespaces using hyphens
for nested paths, e.g. `colors.brand.500` → `bg-brand-500`,
`radii.md` → `rounded-md`, `sizes.control.md` → `h-control-md`.
Named spacing aliases such as `gap-space-4` explicitly use the System
spacing scale in either Wind preset; Wind4's ordinary numeric spacing
continues to use its native spacing multiplier. The resulting utilities
refer to System CSS variables; the actual values
(including nested theme and dark-mode changes) live in
`virtual:destyler.css`. System breakpoints are mapped to literal values
because CSS variables cannot be used in media queries. Named colors use
UnoCSS's native `DEFAULT` palette entries so standard scales such as
`red-500` are retained, and nested custom theme overrides still take
precedence. The common `bg-primary/50`, `text-primary/50` and
`border-primary/50` numeric slash syntax uses color mixing for shared
variable references, while ordinary UnoCSS colors use native behavior.

The bridge creates no resets or duplicate component CSS. Wind4 includes
its own reset by default; configure UnoCSS's native CSS layers (as above)
so its reset remains below the System component layer and its utility
and shortcut layers come afterward. The bridge never changes these
user-owned preset or layer settings.


## Compatibility matrix

The native UnoCSS generator tests every official 66.13.0 preset, including
the two separately installed compatibility presets:

| Preset | Verified feature |
| --- | --- |
| Mini, Wind3, Wind4 | Shared colors, radii, dimensions, named spacing, custom rules and shortcuts |
| Uno, Wind (deprecated aliases) | Same native utility contract |
| Attributify | Attribute extraction and shared colors and radius |
| Tagify | Tag extraction with a user-selected prefix |
| Icons | CSS icon generation from an offline user collection, without a utility preset |
| Typography | Native prose styles alongside token utilities |
| Web Fonts | User font theme extension using an offline provider, alongside shared fonts |
| Rem to px | Native rem-to-px postprocessing with Mini |
| Legacy Compat | Native comma-style color output with Wind3 |

These are supported combinations, not a claim that arbitrary upstream
presets are mutually compatible; UnoCSS itself documents that Legacy
Compat is incompatible with Wind4. The bridge never installs any of them.
