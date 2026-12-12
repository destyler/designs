<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import type { Snippet } from 'svelte'
  import { Popover as Primitive } from '@destyler-kit/svelte/popover'
  import { popoverPositioning, popoverText, popoverWidth } from './model.js'
  import type { PopoverProps } from './types.js'

  let { trigger, title, description, closeLabel, showClose = true, placement, width, open, defaultOpen, onOpenChange, children, slotProps, rootProps, rootRef, size }:
    PopoverProps & { children?: Snippet } = $props()
  const text = $derived(popoverText(trigger, title, closeLabel, description))
  const id = $props.id()
  const ids = { title: `${id}-title`, description: `${id}-description` }
  let wrapper: HTMLDivElement
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-popover'))
  $effect(()=>{const callback=rootRef,node=wrapper;return untrack(()=>attachRootRef(callback,node))})
</script>

<div class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("popover", { size })} bind:this={wrapper}>
  <Primitive.Root {open} {defaultOpen} modal={false} portalled={false}
    positioning={popoverPositioning(placement)} {ids} onOpenChange={event => onOpenChange?.(event.open)}>
    <Primitive.Trigger class={resolveSlotClass(slotProps, 'trigger', 'rd-button')}>{text.trigger}</Primitive.Trigger>
    <Primitive.Positioner class={resolveSlotClass(slotProps, 'positioner')}>
      <Primitive.Content style={width === undefined ? undefined : `inline-size:${popoverWidth(width)}`} class={resolveSlotClass(slotProps, 'content')} aria-labelledby={text.title ? ids.title : undefined} aria-label={text.title ? undefined : text.trigger} aria-describedby={text.description ? ids.description : undefined}>
        {#if text.title}<Primitive.Title class={resolveSlotClass(slotProps, 'title')}>{text.title}</Primitive.Title>{/if}
        {#if text.description}<Primitive.Description class={resolveSlotClass(slotProps, 'description')}>{text.description}</Primitive.Description>{/if}
        <div class={resolveSlotClass(slotProps, 'body', 'rd-popover-body')}>{@render children?.()}</div>
        {#if showClose}<Primitive.CloseTrigger class={resolveSlotClass(slotProps, 'closeTrigger', 'rd-button')} aria-label={text.closeLabel}>{text.closeLabel}</Primitive.CloseTrigger>{/if}
      </Primitive.Content>
        <Primitive.Arrow class={resolveSlotClass(slotProps, 'arrow')} aria-hidden="true">
          <Primitive.ArrowTip class={resolveSlotClass(slotProps, 'arrowTip')} />
        </Primitive.Arrow>
    </Primitive.Positioner>
  </Primitive.Root>
</div>
