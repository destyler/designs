<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import type { Snippet } from 'svelte'
  import { ScrollArea as Primitive } from '@destyler-kit/svelte/scroll-area'
  import { scrollAreaOptions } from './model.js'
import type { ScrollAreaProps } from './types.js'

  const props: ScrollAreaProps & { children?: Snippet } = $props()
  const options = $derived(scrollAreaOptions(props))
  let style = $derived(`height:auto;max-height:${options.style.maxHeight};overflow-x:${options.style.overflowX};overflow-y:${options.style.overflowY};scrollbar-width:auto`)
</script>

<Primitive.Root type="always" {...resolveRecipeApi("scroll-area", {})} class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-scroll-area')}>
  <Primitive.Viewport class={resolveSlotClass(props.slotProps, 'viewport')} role="region" aria-label={options.label} {style} data-rd-orientation={options.orientation}>
    <Primitive.Content class={resolveSlotClass(props.slotProps, 'content')}>{@render props.children?.()}</Primitive.Content>
  </Primitive.Viewport>
  {#if options.orientation !== 'horizontal'}<Primitive.Scrollbar orientation="vertical" class={resolveSlotClass(props.slotProps,'scrollbar')}><Primitive.Thumb class={resolveSlotClass(props.slotProps,'thumb')}/></Primitive.Scrollbar>{/if}
  {#if options.orientation !== 'vertical'}<Primitive.Scrollbar orientation="horizontal" class={resolveSlotClass(props.slotProps,'scrollbar')}><Primitive.Thumb class={resolveSlotClass(props.slotProps,'thumb')}/></Primitive.Scrollbar>{/if}
  {#if options.orientation === 'both'}<Primitive.Corner class={resolveSlotClass(props.slotProps,'corner')}/>{/if}
</Primitive.Root>
