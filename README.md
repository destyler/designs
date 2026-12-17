# Destyler Designs

Framework-native, ready-to-use UI components for React, Vue, Solid and Svelte.
Built on the unstyled Destyler Kit primitives; Designs provides composition,
accessibility defaults and a pluggable design system.

## Repository

| Path | Purpose |
| --- | --- |
| `packages/react`, `packages/vue`, `packages/solid`, `packages/svelte` | Independent framework packages; each has 47 component families |
| `packages/shared` | Shared documentation; historical styles live only in test fixtures |
| `packages/system` | Framework-independent styling engine and build tool integrations |
| `packages/presets/*` | Independent visual presets; `shadcn` and `element-plus` |
| `packages/plugins/*` | Optional native atomic-CSS adapters for UnoCSS and Tailwind |
| `examples/ready` | Four native consumer examples |
| `playground` | Interactive component catalog and explicit usage examples |
| `examples/ready-docs` | Historical private consumer documentation regression fixtures |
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

All 47 families have dedicated directories and export-only package entries.
Each framework exposes all 47 independent component subpaths, for example
`@destyler-ui/react/select` or `@destyler-ui/vue/select`, as well as its root entry.
Keep framework-native state, controls and accessibility behavior in the
component; every component owns its public props in a local `types.ts`.
Each framework has its own model, utilities, native DOM attributes, refs and
lifecycle. System owns the static visual recipe contract; shared contains
only documentation. The
style engine generates CSS at build time, not each time a component renders.
The public component API is intentionally closed: consumers pass business
properties such as options, value, label and slotProps. Internal styled slots
are not public package exports; Kit already provides composable primitives.
All 47 families have typed recipe anatomy and static shadcn styles for
React, Vue, Solid and Svelte. Eight React families use internal slot recipe
contexts; simple and other multi-part components bind the native recipe
metadata without imposing a new public compound API. The generated CSS is
scoped to in-tree composition; detached portal styling requires a separately
verified scope strategy. Historical CSS assets live under test/fixtures/legacy-theme for private regression fixtures, never exported by the UI packages.
Kit remains the unstyled primitive layer.


## Use components

The four styled `@destyler-ui/{react,vue,solid,svelte}` packages are currently
private build artifacts, not published releases. The existing npm 0.0.7
packages are older headless adapters. The candidate uses published
`@destyler-kit/*@0.0.12` and Core 0.3.10.

```tsx
import { Select } from '@destyler-ui/react'
import 'virtual:destyler.css'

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
[System architecture](packages/system/README.md). The optional [UnoCSS](packages/plugins/unocss/README.md) and [Tailwind](packages/plugins/tailwind/README.md) bridges reuse the same resolved tokens without replacing either native engine.

## Styling system

The [System package](packages/system/README.md) supports Vite, Webpack and Rspack
with the same `destyler.config.ts` and `import 'virtual:destyler.css'`. Consumer demos use that exact configuration. Storybook generates both preset styles through System and activates only one at a time.

```ts
import { defineConfig } from '@destyler-ui/system'
import { presetShadcn } from '@destyler-ui/preset-shadcn'

export default defineConfig({
  presets: [presetShadcn()],
})
```

The optional Shadcn preset uses a single shadcn visual style: 33 reference families and 13 Destyler extensions. System is the only source of component CSS; neither framework packages nor presets export precompiled styles. System and Preset are private local packages as well. The independent Element Plus preset uses the pinned Theme Chalk visual language (version 2.14.9) and the same native adapters; select one preset per System configuration.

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

Storybook is a development and verification surface. It is organized by React, Vue, Svelte and Solid, with native live Controls, semantic sizes, explicit state and composition scenarios, and framework-specific copyable source. Consumer layout examples distinguish CSS dimensions from actual public props. The thirteen Destyler extensions use the pinned Base Nova design language without claiming an upstream equivalent. Standalone consumer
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

### Liquid Glass preset

Select **Liquid Glass** in Storybook’s **Design preset** toolbar to preview
the same React, Vue, Svelte, and Solid components. In an app, add
`@destyler-ui/preset-liquid-glass` to your System configuration and keep using
`virtual:destyler.css`. The optional WebGL plugin demos are separate.
