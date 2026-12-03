# Destyler UI

Destyler UI is the styled component library built on Destyler Kit. The four independent packages are named `@destyler-ui/react`, `@destyler-ui/vue`, `@destyler-ui/solid` and `@destyler-ui/svelte`; each has only its corresponding Kit and framework peers. Shared style tokens, CSS and component contracts are built from the same source.

**Important:** the current local archives are private previews. The existing npm `@destyler-ui/*@0.0.7` are historical headless primitives, not these styled components. Do not run an unversioned `npm install @destyler-ui/*` expecting these components. Existing primitive consumers can migrate to `@destyler-kit/*@0.0.9`; a styled release needs a deliberate version and migration plan.

## Try one framework locally

```sh
npm ci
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

The generator creates an independent application using the actual archived package, its selected Kit peer and runtime dependencies. Keep the archive at a versioned relative location for persistent applications and commit the lockfile with the archive. The examples reflect the same 45 component families across the four frameworks.

## Package imports

```tsx
import { useState } from 'react'
import { Select } from '@destyler-ui/react'
import '@destyler-ui/react/theme.css'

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
import '@destyler-ui/vue/theme.css'
const workspace = ref('studio')
const options = [{ label: 'Personal', value: 'personal' }, { label: 'Studio', value: 'studio' }]
</script>
<template>
  <Select label="Workspace" description="Choose your workspace" :options="options" v-model:value="workspace" size="sm"
    :slot-props="{ trigger: { class: 'workspace-trigger' } }" />
</template>
```

```tsx
import { createSignal } from 'solid-js'
import { Select } from '@destyler-ui/solid'
import '@destyler-ui/solid/theme.css'

export default function App() {
  const [workspace, setWorkspace] = createSignal('studio')
  return <Select label="Workspace" description="Choose your workspace" options={[
  { label: 'Personal', value: 'personal' },
  { label: 'Studio', value: 'studio' },
]} value={workspace()} onValueChange={setWorkspace} size="sm"
  slotProps={{ trigger: { class: 'workspace-trigger' } }} />
}
```

```svelte
<script lang="ts">
  import { Select } from '@destyler-ui/svelte'
  import '@destyler-ui/svelte/theme.css'
  let workspace = $state('studio')
  const options = [{ label: 'Personal', value: 'personal' }, { label: 'Studio', value: 'studio' }]
</script>
<Select label="Workspace" description="Choose your workspace" {options} value={workspace} onValueChange={next => workspace = next} size="sm"
  slotProps={{ trigger: { class: 'workspace-trigger' } }} />
```

Each package also exports `./types`, `./theme.css` and `./themes/shadcn.css`. The internal Ready source fixture remains private and is not the consumer entry point for the named distribution.
