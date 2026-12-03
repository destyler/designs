<script lang="ts">
  import { resolveSlotClass } from '../../styled-system/recipe-contract.js'
  import type { Snippet } from 'svelte'
  import { Label as Primitive } from '@destyler-kit/svelte/label'
  import type { LabelProps } from '../../../../shared/Label.js'

  const props: LabelProps & { children?: Snippet } = $props()
</script>

<Primitive.Root class={resolveSlotClass(props.slotProps,'root','rd-component')} for={props.for}>
  {@render props.children?.()}
</Primitive.Root>
