# System and installable Presets (experimental)

This is a local, private 0.0.0 prototype covering Select, Checkbox, Switch, Dialog, RadioGroup, Slider, NumberInput and Combobox.
The four-framework UI packages retain their legacy CSS. The generated CSS
is an **alternative** stylesheet for these eight components;
do not import the legacy full theme in the same pilot app.

## Package boundaries

- `@destyler-kit/*`: interaction, ARIA, native forms and framework bindings.
- `@destyler-ui/{react,vue,solid,svelte}`: convenient component API and stable
  slot/recipe metadata.
- `@destyler-ui/system`: framework-independent config resolver, design-token
  dictionary, conditions, utility aliases, slot recipe compiler and type output.
- `@destyler-ui/preset-shadcn`: New York-inspired shadcn visual recipes for the pilot.

These packages are not published. `npm run pack:system` creates two local
archives, then verifies they install in an independent consumer.

## Configuration and integration

Following UnoCSS, all integrations auto-discover `destyler.config.ts` in the
bundler root. There is no implicit preset.

```ts
// destyler.config.ts
import { defineConfig } from '@destyler-ui/system'
import { presetShadcn } from '@destyler-ui/preset-shadcn'

export default defineConfig({
  presets: [presetShadcn()],
  theme: {
    semanticTokens: { colors: { primary: '#7c3aed' } },
    tokens: { sizes: { control: { md: '40px' } } },
  },
})
```

### Vite

```ts
// vite.config.ts (alongside the selected framework plugin)
import { defineConfig } from 'vite'
import Destyler from '@destyler-ui/system/vite'

export default defineConfig({
  plugins: [Destyler()],
})
```

### Webpack

```ts
// webpack.config.mjs
import Destyler from '@destyler-ui/system/webpack'

export default {
  plugins: [Destyler()],
  // Use the project's existing CSS loader pipeline, or native CSS:
  experiments: { css: true },
  module: { rules: [{ test: /\.css$/, type: 'css/auto' }] },
}
```

### Rspack

```ts
// rspack.config.mjs
import Destyler from '@destyler-ui/system/rspack'

export default {
  plugins: [Destyler()],
  experiments: { css: true },
  module: { rules: [{ test: /\.css$/, type: 'css/auto' }] },
}
```

All three support the same entry import:

```tsx
import 'destyler.css'
import { Select, Checkbox } from '@destyler-ui/react'

<Select label="Workspace" options={options} size="md" />
<Checkbox label="Enabled" defaultChecked size="lg" />
```

Add `@destyler-ui/system/client` to TypeScript's `types` or use a
triple-slash reference for strict side-effect import checking.
For an alternative config file use `Destyler(undefined, { configFile: './my-design.ts' })`;
for inline config use `Destyler(config)`. The optional second argument
supports explicit component selection, e.g. `{ components: ['select', 'checkbox'] }`.

Vite serves a virtual stylesheet and supports CSS hot updates on config
changes. Webpack and Rspack build a generated CSS file under the project's
`node_modules/.cache/destyler` and use their native CSS pipeline; config
changes trigger a rebuild in watch mode. The integration uses unconfig
(the same config-loading library UnoCSS uses), no runtime style-engine
injection. All three have been tested with the versions pinned in the
repository. Source scanning/auto-extraction are future work.

Alternatively import `@destyler-ui/preset-shadcn/styles.css` for prebuilt
shadcn CSS, without a build plugin or a Provider. The generator can be called
directly as `createSystem(config).generateCSS()` in any build tool and writes
custom CSS that can be loaded in SSR without executing a style engine.

## Model and precedence

Presets declare partial configs; nested presets are visited first, then
presets in list order, then the user's config. Named plugins support
`config` and `transformCSS` hooks and stable `pre`, normal, `post` order.
The user config wins over plugin defaults. Config/recipe maps merge deeply,
arrays replace rather than concatenate; plugin/preset names must be unique.
Invalid anatomy, token cycles, unresolved references, unknown conditions and
invalid variant metadata fail instead of emitting incomplete recipes.

Theme tokens use `{colors.primary}` references; semantic modes override
semantic values in `data-rd-theme` scopes. Nested explicit default resets
inherited mode values. Utility aliases map token categories onto CSS
properties; nested conditions emit selectors or media/container queries.
Styles are emitted into the standard theme/base/components/utilities
cascade layers. The hidden-state safeguard is appended outside visual
layers. Resets are opt-in. Do not use a deliberate important override of
behavior-critical styles.

Recipes have base, variants, defaultVariants and compoundVariants.
The eight migrated Ready recipes are Select, Checkbox, Switch, Dialog, RadioGroup, Slider, NumberInput and Combobox.
All support size `sm/md/lg` (default `md`). Select also supports
`variant="outline" | "filled"` and Checkbox supports
`variant="solid" | "outline"`. Their visual props are never forwarded to
Kit behavior or arbitrary DOM attributes. Presets may customize each
style independently, but unknown axes or unsupported values are rejected
at generation time. The authoritative schema is in
`packages/shared/component-api.ts`; `npm run generate:recipes` emits the
compiler contract, which the System build verifies against the source.
This gives independent packages the same typed contract without private
dependencies. RadioGroup and Slider expose native orientation (vertical/horizontal) to Kit and the same finite visual axis; the defaults remain vertical for RadioGroup and horizontal for Slider. All eight use the same generated contract. Explicit slot targets support layout wrappers, helper nodes, and direct primitive roots. Custom app-defined variant axes/module augmentation are
future work.

The existing adapters use CSS `@scope` boundaries to avoid leaking sizing
to nested Ready components; this pilot retains that modern-browser
requirement. Legacy browser coverage, auto-extraction/safelist,
all-component migration, additional token categories, full CSS AST/value
validation and public npm release remain follow-up work.

## Verify

- `npm run test:system`: deterministic CSS, preset/plugin ordering, validation and type manifest.
- `npm run pack:system`: independent local npm installation with static/virtual CSS equivalence.
- `npm run test:system:integrations`: Webpack/Rspack production CSS output, computed styles, watch rebuild and Vite dev CSS HMR.
- `npm run test:system:browser`: production Vite builds of all four real
  framework components, actual Tailwind CSS, nested theme scopes and pointer/keyboard interaction, plus a static CSS consumer without a styling plugin.

## Preset workspaces

Official presets live under `packages/presets/<name>`, with the separate npm
package name `@destyler-ui/preset-<name>`. A preset exports its factory as the
default export. The workspace glob and build/pack scripts discover those
packages automatically; no built-in visual preset is installed by System.
