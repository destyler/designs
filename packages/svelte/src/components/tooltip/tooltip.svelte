<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { onMount } from 'svelte'
  import { Tooltip as Primitive } from '@destyler-kit/svelte/tooltip'
  import { attachTooltipPolicy, tooltipPositioning, tooltipText } from './model.js'
import type { TooltipProps } from './types.js'

  let { trigger, text, slotProps, rootProps, rootRef, size }: TooltipProps = $props()
  const copy = $derived(tooltipText({ trigger, text }))
  let root: HTMLDivElement
  let open = $state(false)
  onMount(() => attachTooltipPolicy(root, value => { open = value }))
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-tooltip'))
  $effect(()=>{const callback=rootRef,node=root;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={root} class={resolveSlotClass(slotProps, 'root', readyRoot.className)} {...readyRoot.attributes} {...resolveRecipeApi("tooltip", { size })}>
  <Primitive.Root {open} interactive closeOnEscape={false} closeOnClick={false} closeOnPointerDown={false} closeOnScroll={false}
    lazyMount={false} unmountOnExit={false} positioning={tooltipPositioning}>
    <Primitive.Trigger type="button" class={resolveSlotClass(slotProps, 'trigger', 'rd-button')}>{copy.trigger}</Primitive.Trigger>
    <Primitive.Positioner class={resolveSlotClass(slotProps, 'positioner')}><Primitive.Content class={resolveSlotClass(slotProps, 'content')}>{copy.text}</Primitive.Content><Primitive.Arrow class={resolveSlotClass(slotProps, 'arrow')} aria-hidden="true"><Primitive.ArrowTip class={resolveSlotClass(slotProps, 'arrowTip')} /></Primitive.Arrow></Primitive.Positioner>
  </Primitive.Root>
</div>
