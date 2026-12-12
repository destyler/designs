# System and installable Presets (experimental)

This is a local, private 0.0.0 preview with all 47 component families. System is the only styling entry; the UI packages and preset do not include precompiled CSS.

## Package boundaries

- `@destyler-kit/*`: interaction, ARIA, native forms and framework bindings.
- `@destyler-ui/{react,vue,solid,svelte}`: convenient component API and stable
  slot/recipe metadata.
- `@destyler-ui/system`: framework-independent config resolver, design-token
  dictionary, conditions, utility aliases, slot recipe compiler and type output.
- `@destyler-ui/preset-shadcn`: Shadcn visual recipes (33 reference families and 13 Destyler extensions).
- `@destyler-ui/preset-element-plus`: independent Element Plus Theme Chalk visual recipes. Select one complete visual preset per System configuration.

These packages are not published. `npm run pack:system` creates System and both preset local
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

To use the Element Plus design instead, change the preset import and factory:

```ts
import { defineConfig } from '@destyler-ui/system'
import presetElementPlus from '@destyler-ui/preset-element-plus'

export default defineConfig({ presets: [presetElementPlus()] })
```

The same native component APIs, bundler plugins and virtual stylesheet work
with either style. Do not combine two complete visual presets in one config.

### Override components directly

The public override API uses component names and actual slots, without
requiring knowledge of the preset's internal recipe schema. You can omit
`presets` entirely: System uses the components' structural contracts,
not a default visual stylesheet.

```ts
export default defineConfig({
  presets: [presetShadcn()],
  components: {
    select: {
      trigger: { borderRadius: '16px' },
      variants: {
        size: { sm: { trigger: { minHeight: '32px' } } },
      },
    },
  },
})
```

Strings use a **user-selected native CSS engine**, never a System-owned
utility parser. Install the matching optional plugin:

```ts
import UnoCSS from '@destyler-ui/unocss'

export default defineConfig({
  presets: [presetShadcn()],
  plugins: [UnoCSS()], // reads your own uno.config.ts
  components: {
    select: {
      trigger: 'rounded-lg bg-primary px-4 hover:bg-accent md:w-64',
      variants: { size: { sm: { trigger: 'h-8' } } },
    },
    button: { root: 'rounded-full' },
  },
})
```

For Tailwind, use `Tailwind('./src/app.css')` from
`@destyler-ui/tailwind` and your native v4 stylesheet. Do not install both
compilers in one System configuration. Object, string and readonly string array overrides can
coexist across slots and variants. Arrays are joined with spaces in order before
being passed to the native compiler, with the same behavior as a single string.
For example, `content: ["grid gap-1", "overflow-y-auto", "rounded-lg bg-white"]`. Blank-only arrays and non-string members are invalid. User overrides are emitted after all preset variant
rules in the `components.overrides` cascade layer, before the application's
ordinary utilities. Unmodified slots and preset recipes stay intact;
unknown names, variants, slots and utility tokens are errors. The engine
uses native apply compilation rather than adding runtime class names.
With no atomic strings, the synchronous generator works as before. For
atomic strings outside a bundler use
`await createSystem(config).generateCSSAsync(options, { root, addWatchFile })`.
All supported bundlers handle the async compilation automatically.
Generated `.destyler/types.d.ts` exports `ComponentOverrides` for
component, slot and variant completion; use `satisfies ComponentOverrides`.
Before running a bundler, use the built-in `ReadyComponentOverrides` type
from `@destyler-ui/system`. Both types suggest all Ready components even
without a visual preset, including slots and finite variants. Generated
types additionally include resolved project-specific recipes and tokens. No
styles or recipes are registered just by importing either type.

```ts
import { defineConfig, type ReadyComponentOverrides } from '@destyler-ui/system'

export default defineConfig({
  components: {
    select: { trigger: { height: '32px' } },
  } satisfies ReadyComponentOverrides,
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
import 'virtual:destyler.css'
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

For environments without a supported bundler plugin, the System generator can be called directly as `createSystem(config).generateCSS()` in any build tool and writes
custom CSS that can be loaded in SSR without executing a style engine.

## Model and precedence

Presets declare partial configs; nested presets are visited first, then
presets in list order, then the user's config. Named plugins support
`config`, `transformCSS` and optional async `compileAtomicCSS` hooks and stable `pre`, normal, `post` order.
The user config wins over plugin defaults. Config/recipe maps merge deeply,
arrays replace rather than concatenate; plugin/preset names must be unique.
Invalid anatomy, token cycles, unresolved references, unknown conditions and
invalid variant metadata fail instead of emitting incomplete recipes.

### Upgrading custom recipes after additive slot changes

Prefer a partial recipe patch for styles you own, omitting `slots`:

```ts
export default defineConfig({
  presets: [presetShadcn()],
  theme: {
    slotRecipes: {
      progress: { base: { track: { borderRadius: '6px' } } },
    },
  },
})
```

This also works with `presetElementPlus()`. The `Progress` recipe now has
a `valueText` slot; previous complete declarations of its four old slots
(and the equivalent prior complete declarations of Slider, Tabs, Calendar,
AvatarGroup, Popover, Tooltip, Tour and ColorPicker) are recognized only
when extending an installed complete current component recipe. The compiler
keeps the current inherited slots and their styles, and applies the custom patch.
IntelliSense and generated types expose the current complete anatomy.

The exception is explicit, not a general union of slot arrays: contract owners
can name previously valid complete anatomies in `compatibleSlotSets`.
Arbitrary incomplete slot lists, duplicates, unknown slots and an incomplete
new recipe with a registered contract still fail. Custom standalone recipes
without a contract retain ordinary array replacement semantics. If you define
a new complete Ready recipe rather than extending one, declare the current
slots and required variants from the adapter contract.

Theme tokens use `{colors.primary}` references; semantic modes override
semantic values in `data-rd-theme` scopes. Nested explicit default resets
inherited mode values. Utility aliases map token categories onto CSS
properties; nested conditions emit selectors or media/container queries.
Styles are emitted into the standard theme/base/components/utilities
cascade layers. The hidden-state safeguard is appended outside visual
layers. Resets are opt-in. Do not use a deliberate important override of
behavior-critical styles.

Recipes have base, variants, defaultVariants and compoundVariants.
The shadcn preset registers the anatomy and variant contracts for all 47
Destyler UI families. The generic System accepts unrelated recipe names and
slot anatomies when no adapter contract has been registered. Most controls
offer finite size tokens; native geometry props (for example numeric QRCode
size or an AspectRatio ratio) retain their original meaning. Visual props
are resolved before forwarding native behavior to Kit. The same static
contract source is consumed by the compiler and native adapters.


The existing adapters use CSS `@scope` boundaries to avoid leaking sizing
to nested Ready components; this pilot retains that modern-browser
requirement. Legacy browser coverage, auto-extraction/safelist,
additional token categories, full CSS AST/value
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

## IntelliSense

Like UnoCSS, suggestions are derived from your actual merged presets and
project config, not a hardcoded list. Importing `virtual:destyler.css` with
any of the three bundler plugins generates `.destyler/types.d.ts`; config
changes regenerate it. Ignore `.destyler/` in version control. Set
`Destyler(undefined, { types: false })` to opt out.

```ts
import type { RecipeStyle, RecipeVariants, TypedSystem, TokenReference } from './.destyler/types'
import { createSystem } from '@destyler-ui/system'
import config from './destyler.config'

const system: TypedSystem = createSystem(config)
system.token('colors.primary') // completion for all resolved token paths

const reference: TokenReference = '{sizes.control.md}'
const variants = { size: 'sm', variant: 'outline' } satisfies RecipeVariants['select']
const style = {
  trigger: {
    bg: 'primary',
    rounded: 'md',
    _focusVisible: { borderColor: 'ring' },
  },
} satisfies RecipeStyle<'select'>
```

`SystemStyle` provides utility and condition suggestions and permits raw CSS.
`RecipeStyle` checks slot names, and `RecipeVariants` checks finite variant
values. Ready components already have native framework prop types; their
supported variants are fixed by the adapter contract, not expanded by adding
a token. All four frameworks can import the generated types.

For editor integrations, `createSystem(config).getAutocomplete()` returns
resolved tokens, references, conditions, utility values, recipes, slots and
variants. This is an editor-independent foundation, not a VS Code extension
or class-name scanning engine. No CLI or PostCSS plugin is required.

## Native CSS-engine plugins

Destyler does not replace your atomic CSS engine. Its framework-neutral recipes
and token variables remain the component style layer. The official optional
bridges translate resolved System tokens into native engine theme configuration.
No engine dependency is installed by the System package itself.

```ts
// destyler.config.ts
export default defineConfig({
  presets: [presetShadcn()],
  theme: {
    semanticTokens: { colors: { primary: '#7c3aed' } },
    tokens: { sizes: { control: { md: '44px' } }, radii: { brand: '19px' } },
    // Merge just the changed slot: inherit anatomy and other style rules.
    slotRecipes: { select: { base: { trigger: { rounded: 'sm' } } } },
  },
})
```

### UnoCSS

```ts
// uno.config.ts
import { defineConfig, presetWind4 } from 'unocss'
import { presetDestyler } from '@destyler-ui/unocss'
import design from './destyler.config'

export default defineConfig({
  presets: [presetWind4(), presetDestyler(design)], // choose your own utility preset
  outputToCssLayers: {
    cssLayerName: (layer) =>
      ['default', 'shortcuts'].includes(layer) ? 'utilities' : layer,
  },
  rules: [['workspace-padding', { 'padding-inline': '23px' }]],
  shortcuts: {
    'workspace-trigger': 'bg-primary rounded-brand workspace-padding',
  },
  theme: { colors: { customaccent: '#ac1300' } },
})
```

Keep the standard UnoCSS Vite plugin alongside the System plugin. Import
`virtual:uno.css` in addition to `virtual:destyler.css`. Native rules,
shortcuts, variants, extraction, user theme, and UnoCSS IntelliSense remain
owned by UnoCSS. The bridge does not select Wind3, Wind4 or any other preset. See the [UnoCSS bridge](../plugins/unocss/README.md).

### Tailwind CSS v4

```ts
// tailwind.config.ts
import { pluginDestyler } from '@destyler-ui/tailwind'
import design from './destyler.config'

export default {
  plugins: [pluginDestyler(design)],
  theme: { extend: { colors: { customaccent: '#ac1300' } } },
}
```

```css
/* app.css */
@import "tailwindcss";
@config "./tailwind.config.ts";
@utility workspace-padding {
  padding-inline: 23px;
}
```

Keep Tailwind's native bundler plugin and CSS import, plus
`virtual:destyler.css`. See the [Tailwind bridge](../plugins/tailwind/README.md).
Both engines share live variable references with the preset, including nested
`data-rd-theme` modes, and project configuration can override each engine's
theme independently. Each can be used alone.

Third-party plugins may read `createSystem(config).getTokenTheme()` to get a
resolved map grouped by token category with hyphenated nested aliases and
live CSS variable values, plus literal breakpoint values. This is the bridge
API; the existing `definePlugin` hooks continue to extend the System config
and transform the generated recipe CSS without modifying component behavior.
