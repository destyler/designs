# @destyler-ui/unocss

This workspace is currently private and unpublished.

A native UnoCSS preset that bridges the **resolved** Destyler design tokens
to a utility theme. It does not replace UnoCSS or own recipe CSS. Use the
same exported config object for both integrations.

```ts
// uno.config.ts
import { defineConfig, presetWind3 } from "unocss"
import { presetDestyler } from "@destyler-ui/unocss"
import destylerConfig from "./destyler.config"

export default defineConfig({
  presets: [presetWind3(), presetDestyler(destylerConfig)],
  rules: [["my-control", { "letter-spacing": "0.03em" }]],
  shortcuts: {
    "select-trigger": "bg-primary rounded-lg my-control",
  },
  theme: {
    colors: { local: "#7653df" },
  },
})
```

Keep the existing System integration and UnoCSS integration in the bundler
configuration. Import both virtual stylesheet entries in your app:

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
preferred UnoCSS utility preset separately (verified with Wind3 66.13.0).
Native autocomplete was tested using the real `@unocss/autocomplete`
engine, not an installed editor extension UI.
When extending the theme, use the bridge after the utility preset; UnoCSS
project-level theme values take precedence.

Destyler token paths are exposed under native theme namespaces using hyphens
for nested paths, e.g. `colors.brand.500` → `bg-brand-500`,
`radii.md` → `rounded-md`, `sizes.control.md` → `h-control-md`.
The resulting utilities refer to System CSS variables; the actual values
(including nested theme and dark-mode changes) live in
`virtual:destyler.css`. System breakpoints are mapped to literal values
because CSS variables cannot be used in media queries. Named colors use
UnoCSS's native `DEFAULT` palette entries so standard scales such as
`red-500` are retained, and nested custom theme overrides still take
precedence. The common `bg-primary/50`, `text-primary/50` and
`border-primary/50` numeric slash syntax uses color mixing for shared
variable references, while ordinary UnoCSS colors use native behavior.

The bridge creates no resets or duplicate component CSS. UnoCSS's default
unlayered utilities can override System's component cascade layer; if
enabling UnoCSS CSS layers yourself, ensure your utility layer comes
after System's component layer.
