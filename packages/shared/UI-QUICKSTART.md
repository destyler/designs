# Destyler UI

Destyler UI is the styled component library built on Destyler Kit. The four independent packages are named `@destyler-ui/react`, `@destyler-ui/vue`, `@destyler-ui/solid` and `@destyler-ui/svelte`; each has only its corresponding Kit and framework peers. Shared style tokens, CSS and component contracts are built from the same source.

**Important:** the current local archives are private previews. The existing npm `@destyler-ui/*@0.0.7` are historical headless primitives, not these styled components. Do not run an unversioned `npm install @destyler-ui/*` expecting these components. Existing primitive consumers can migrate to `@destyler-kit/*@0.0.9`; a styled release needs a deliberate version and migration plan.

## Try one framework locally

```sh
npm ci
npm run pack:system
npm run build:ui -- vue # or react, solid, svelte
# The command prints the absolute local tarball path and integrity.
# Substitute the exact printed archive path below.
node scripts/create-ready-consumer.ts vue /tmp/destyler-ui-vue-demo /absolute/destyler-ui-vue-0.0.0.tgz --ui
cd /tmp/destyler-ui-vue-demo
npm install
npm run check
npm run build
npm run dev
```

The generator creates an independent application using the actual archived package, its selected Kit peer and runtime dependencies. Keep all three local archives at versioned relative locations for persistent applications and commit the lockfile with the archive. The examples reflect the same 46 component families across the four frameworks.

## Configure System

```ts
// destyler.config.ts
import { defineConfig } from '@destyler-ui/system'
import { presetShadcn } from '@destyler-ui/preset-shadcn'
export default defineConfig({ presets: [presetShadcn()] })
```

Shadcn uses a single pinned visual style. For the same typography as the official site, optionally install `@fontsource-variable/geist` and import it in the application entry; or override `theme.tokens.fonts.body` in System. The preset never installs a font or default CSS by itself.

To use Element Plus, install its local archive from the same pack command
(`artifacts/system-packages/destyler-ui-preset-element-plus-0.0.0.tgz`)
in the independent consumer and use `presetElementPlus()` from
`@destyler-ui/preset-element-plus` instead of `presetShadcn()`.

Add the [Vite, Webpack or Rspack plugin](../system/README.md). Import `virtual:destyler.css` once in the entry point.

## Package imports

```tsx
import { useState } from 'react'
import { Select } from '@destyler-ui/react'
import 'virtual:destyler.css'

export default function App() {
  const [workspace, setWorkspace] = useState('studio')
  return <Select label="Workspace" description="Choose your workspace" options={[
  { label: 'Personal', value: 'personal' },
  { label: 'Studio', value: 'studio' },
]} value={workspace} onValueChange={setWorkspace} size="sm"
  slotProps={{ trigger: { className: 'workspace-trigger' } }} />
}
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Select } from '@destyler-ui/vue'
import 'virtual:destyler.css'
const workspace = ref('studio')
const options = [{ label: 'Personal', value: 'personal' }, { label: 'Studio', value: 'studio' }]
</script>
<template>
  <Select label="Workspace" description="Choose your workspace" :options="options" v-model:value="workspace" size="sm"
    :slot-props="{ trigger: { className: 'workspace-trigger' } }" />
</template>
```

```tsx
import { createSignal } from 'solid-js'
import { Select } from '@destyler-ui/solid'
import 'virtual:destyler.css'

export default function App() {
  const [workspace, setWorkspace] = createSignal('studio')
  return <Select label="Workspace" description="Choose your workspace" options={[
  { label: 'Personal', value: 'personal' },
  { label: 'Studio', value: 'studio' },
]} value={workspace()} onValueChange={setWorkspace} size="sm"
  slotProps={{ trigger: { className: 'workspace-trigger' } }} />
}
```

```svelte
<script lang="ts">
  import { Select } from '@destyler-ui/svelte'
  import 'virtual:destyler.css'
  let workspace = $state('studio')
  const options = [{ label: 'Personal', value: 'personal' }, { label: 'Studio', value: 'studio' }]
</script>
<Select label="Workspace" description="Choose your workspace" {options} value={workspace} onValueChange={next => workspace = next} size="sm"
  slotProps={{ trigger: { className: 'workspace-trigger' } }} />
```

Each package also exports `./types` and component subpaths. No package exports CSS. The internal Ready source fixture remains private and is not the consumer entry point for the named distribution.
