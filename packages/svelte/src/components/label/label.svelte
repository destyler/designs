<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import type { Snippet } from 'svelte'
  import { Label as Primitive } from '@destyler-kit/svelte/label'
  import type { LabelProps } from './types.js'

  const props: LabelProps & { children?: Snippet } = $props()
</script>

<Primitive.Root {...resolveRecipeApi("label", props)} class={resolveSlotClass(props.slotProps,'root','rd-component')} for={props.for}>
  {@render props.children?.()}
</Primitive.Root>
