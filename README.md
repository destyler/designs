# Destyler Designs

Framework-native, ready-to-use UI components for React, Vue, Solid and Svelte.
Built on the unstyled Destyler Kit primitives; Designs provides composition,
accessibility defaults and a pluggable design system.

## Repository

| Path | Purpose |
| --- | --- |
| `packages/react`, `packages/vue`, `packages/solid`, `packages/svelte` | Independent framework packages; each has 45 component families |
| `packages/shared` | Framework-independent component contracts and temporary legacy CSS bridge |
| `packages/system` | Framework-independent styling engine and build tool integrations |
| `packages/presets/*` | Independent visual presets; currently `shadcn` |
| `examples/ready` | Four native consumer examples |
| `examples/storybook` | Interactive component catalog and explicit usage examples |
| `examples/ready-docs` | Executable consumer documentation fixtures |
| `scripts` | Packaging, builds and verification |
| `test` | Component, package, SSR and API regression tests |

## Use components

The four styled `@destyler-ui/{react,vue,solid,svelte}` packages are currently
private build artifacts, not published releases. The existing npm 0.0.7
packages are older headless adapters. The candidate uses published
`@destyler-kit/*@0.0.9` and Core 0.3.7.

```tsx
import { Select } from '@destyler-ui/react'
import '@destyler-ui/react/theme.css'

<Select
  label="Workspace"
  options={[
    { label: 'Personal', value: 'personal' },
    { label: 'Studio', value: 'studio' },
  ]}
  defaultValue="studio"
  size="sm"
/>
```

See the [four-framework quickstart](packages/shared/UI-QUICKSTART.md) and
[component contracts](packages/shared/README.md).

## Styling system

The [System package](packages/system/README.md) supports Vite, Webpack and Rspack
with the same `destyler.config.ts` and `import 'destyler.css'`.

```ts
import { defineConfig } from '@destyler-ui/system'
import { presetShadcn } from '@destyler-ui/preset-shadcn'

export default defineConfig({
  presets: [presetShadcn()],
})
```

This new CSS path currently covers Select and Checkbox. The existing component
stylesheet remains available until all recipes have migrated and passed consumer
tests. System and Preset are private local packages as well.

## Development

```sh
npm ci
npm run dev              # Storybook
npm run build            # UI archives, System and static Storybook
npm run build --workspace @destyler-ui/vue # build a single framework
npm run check:types
npm run test:ci
npm run test:system:integrations
npm run test:ui:consumers
```

Storybook is a development and verification surface. Standalone consumer
installations, native interactions, SSR/hydration, types and package builds
are verified independently of the preview.
