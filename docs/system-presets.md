# System and installable Presets (experimental)

This is a local, private 0.0.0 prototype for Select and Checkbox. Existing
four-framework UI packages and their legacy CSS remain unchanged. The
generated CSS is an **alternative** stylesheet for these two components;
do not import the legacy full theme in the same pilot app.

## Package boundaries

- `@destyler-kit/*`: interaction, ARIA, native forms and framework bindings.
- `@destyler-ui/{react,vue,solid,svelte}`: convenient component API and stable
  slot/recipe metadata.
- `@destyler-ui/system`: framework-independent config resolver, design-token
  dictionary, conditions, utility aliases, slot recipe compiler and type output.
- `@destyler-ui/preset-default`: complete visual recipe for the pilot.
- `@destyler-ui/preset-compact`: composable dense design tokens.

These packages are not published. `npm run pack:system` creates three local
archives, then verifies they install in an independent consumer.

## Vite

```ts
import { defineConfig } from '@destyler-ui/system'
import { presetDefault } from '@destyler-ui/preset-default'
import { presetCompact } from '@destyler-ui/preset-compact'

export default defineConfig({
  presets: [presetDefault(), presetCompact()],
  theme: {
    semanticTokens: { colors: { primary: '#7c3aed' } },
    tokens: { sizes: { control: { md: '40px' } } },
  },
})
```

```ts
// vite.config.ts (alongside the selected framework plugin)
import { defineConfig } from 'vite'
import { destyler } from '@destyler-ui/system/vite'
import design from './destyler.config'

export default defineConfig({
  plugins: [destyler(design, { components: ['select', 'checkbox'] })],
})
```

```tsx
import 'virtual:destyler.css'
import { Select, Checkbox } from '@destyler-ui/react'

<Select label="Workspace" options={options} size="md" />
<Checkbox label="Enabled" defaultChecked size="lg" />
```

The Vite adapter is explicit: no source scanner, no runtime injection.
Alternatively import `@destyler-ui/preset-default/styles.css` for default
static CSS, without a Vite plugin or a Provider. The generator can be called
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
Current Ready adapters expose **only** `sm/md/lg` and default `md` for the
two pilot recipes. Presets can set values for each independently; arbitrary
adapter prop extensions (including new variant axes or size keys) are
rejected rather than silently defaulted. The generator emits a type
manifest and the helper supports inferred recipe variant keys, but app
module augmentation and runtime metadata/typegen integration for custom
variant props are future work.

The existing adapters use CSS `@scope` boundaries to avoid leaking sizing
to nested Ready components; this pilot retains that modern-browser
requirement. Legacy browser coverage, auto-extraction/safelist,
all-component migration, additional token categories, full CSS AST/value
validation and public npm release remain follow-up work.

## Verify

- `npm run test:system`: deterministic CSS, preset/plugin ordering, validation and type manifest.
- `npm run pack:system`: independent local npm installation with static/virtual CSS equivalence.
- `npm run test:system:browser`: production Vite builds of all four real
  framework components, actual Tailwind CSS, nested theme scopes and pointer/keyboard interaction, plus a static CSS consumer without a styling plugin.
