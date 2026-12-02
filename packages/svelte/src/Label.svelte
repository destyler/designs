<script lang="ts">
  import { resolveSlotClass } from '../../shared/component-api'
  import type { Snippet } from 'svelte'
  import { Label as Primitive } from '@destyler-kit/svelte/label'
  import type { LabelProps } from '../../shared/Label'

  const props: LabelProps & { children?: Snippet } = $props()
</script>

<Primitive.Root class={resolveSlotClass(props.slotProps,'root','rd-component')} for={props.for}>
  {@render props.children?.()}
</Primitive.Root>
