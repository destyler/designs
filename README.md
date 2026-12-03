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
| `scripts` | Build orchestration, artifact assembly and verification |
| `test` | Component, package, SSR and API regression tests |

## Internal component architecture

The four framework adapters keep the same domain boundaries without forcing a
React runtime onto Vue, Solid or Svelte:

```text
packages/react/src/
  components/
    select/
      select.tsx
      hidden-select.tsx
      index.ts
    checkbox/
    dialog/
    ...
  hooks/
  styled-system/
  index.tsx
```

All 45 families have dedicated directories and export-only package entries.
Each framework exposes all 45 independent component subpaths, for example
`@destyler-ui/react/select` or `@destyler-ui/vue/select`, as well as its root entry.
Keep framework-native state, controls and accessibility behavior in the
component; keep deterministic API/recipe contracts in `packages/shared`;
keep native ref and style binding lifecycles in the framework adapter. The
style engine generates CSS at build time, not each time a component renders.
The Ready API stays intact. React's eight System-backed families additionally
expose a styled compound namespace with `Root`, `RootProvider`, typed slot
parts and `PropsProvider` (visual defaults), backed by the same static style
factory and recipe context that Ready uses. For example:

```tsx
<Select.Root collection={collection} size="sm">
  <Select.Label>Workspace</Select.Label>
  <Select.Control>
    <Select.Trigger><Select.ValueText /></Select.Trigger>
  </Select.Control>
  <Select.Positioner><Select.Content>{/* Items */}</Select.Content></Select.Positioner>
  <Select.HiddenSelect />
</Select.Root>
```

For React, `styled-system` is not an Emotion implementation: the factory
selects finite recipe metadata and slot classes, while Kit owns machine state,
accessibility, polymorphism and native events. The complete runnable example
is in `examples/compound/react`. The other framework compound APIs and the
remaining 37 visual recipes are still being migrated. The scoped CSS path
styles in-tree composition; portalled slot styling requires a separately
verified scope strategy. Kit remains the unstyled primitive layer.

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

This new CSS path currently covers Select, Checkbox, Switch, Dialog, RadioGroup, Slider, NumberInput and Combobox (8 of 45 families). The existing component
stylesheet remains available until all recipes have migrated and passed consumer
tests. System and Preset are private local packages as well.

## Development

```sh
npm ci
npm run dev              # Storybook
npm run build            # UI archives, System and static Storybook
npm run build --workspace @destyler-ui/vue # build a single framework
npm run check:types
npm run check:tooling    # strict core tooling types + native TS syntax
npm run lint             # TypeScript source lint
npm run format:check     # formatting for tooling, system and presets
npm run test:ci
npm run test:system:integrations
npm run test:ui:consumers
```

React, Vue, Solid, System and Preset use package-local `tsdown.config.ts`.
Vue uses its official Vite compiler and declaration support; Solid preserves
JSX for its own consumer compiler. Svelte uses `@sveltejs/package` with a
single input root containing its framework source and the shared contracts;
no source paths or emitted imports are rewritten for production builds.
`npm run build:ui` orchestrates workspace builds and checks the actual npm
archives. The separate `build:fixture` source assembly is for legacy regression
fixtures; production React, Vue and Solid packages do not depend on it.

Storybook is a development and verification surface. Standalone consumer
installations, native interactions, SSR/hydration, types and package builds
are verified independently of the preview.

### Code conventions

- Use Node 24 or newer and TypeScript for authored scripts and tests. Run them
  directly with Node's type stripping; imports between tooling files include
  the `.ts` extension. Keep generated JavaScript (including package outputs
  and test-consumer fixtures) as JavaScript to test the real distribution.
- Three empty `svelte.config.js` compatibility entries remain because the
  installed Svelte tooling discovers this filename. Do not add application
  logic to them.
- Follow the Chakra-inspired Prettier style: two spaces, double quotes,
  no semicolons, trailing commas and an 80-column target. Run
  `npm run format:write` for the enforced scope (scripts, tests, system and
  presets). Existing framework components can adopt the same style separately
  without mixing cosmetic rewrites into component changes.
- Prefer named exports and explicit type imports. ESLint rejects duplicate
  imports and debugger statements across authored TS/TSX files. Preserve
  side-effect import order; do not use automatic import rearrangement.
- The core packaging/build helpers have a separate strict, erasable-only
  TypeScript project. Legacy dynamic browser/SSR regression helpers execute
  as TS with runtime assertions and syntax checks; they are not yet all
  included in strict type checking. Extend the typed tooling project as
  those helpers acquire explicit contracts. Component packages retain their
  own strict framework-native checks.

CI enforces tooling type and syntax checks, lint, formatting, regression
tests, and framework-specific builds. Source and test fixtures must not
depend on generated artifacts checked into Git.
