<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { untrack, type Snippet } from 'svelte'
  import { FloatingPanel as Primitive } from '@destyler-kit/svelte/floating-panel'
  import { connectFloatingPanelFocus, createFloatingPanelLayout, floatingPanelGeometry, floatingPanelText } from './model.js'
import type { FloatingPanelProps } from './types.js'

  let { trigger, title, moveHint, closeLabel, open, defaultOpen, onOpenChange, children, slotProps, rootProps, rootRef, size }:
    FloatingPanelProps & { children?: Snippet } = $props()
  const text = $derived(floatingPanelText(trigger, title, moveHint, closeLabel))
  const id = $props.id()
  const ids = { title: `${id}-title` }
  const hintId = `${id}-movement`
  let localOpen = $state(untrack(() => defaultOpen ?? false))
  const expanded = $derived(open ?? localOpen)
  let geometry = $state.raw(floatingPanelGeometry)
  const layout = createFloatingPanelLayout(next => { geometry = next })
  let root: HTMLDivElement
  $effect(() => connectFloatingPanelFocus(root))
  $effect(() => layout.connect(root))
  function change({ open: next }: { open: boolean }) {
    if (open === undefined) localOpen = next
    onOpenChange?.(next)
  }
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-floating-panel'))
  $effect(()=>{const callback=rootRef,node=root;return untrack(()=>attachRootRef(callback,node))})
</script>

<div class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("floating-panel", { size })} bind:this={root}>
  <Primitive.Root {...geometry} {ids} open={expanded} closeOnEscape allowOverflow={false} resizable={false} onPositionChange={layout.position} onSizeChange={layout.size} onOpenChange={change}>
    <Primitive.Trigger class={resolveSlotClass(slotProps, 'trigger', 'rd-button')} aria-haspopup="dialog" aria-expanded={expanded}>{text.trigger}</Primitive.Trigger>
    <Primitive.Positioner class={resolveSlotClass(slotProps, 'positioner')}>
      <Primitive.Content class={resolveSlotClass(slotProps, 'content')} aria-describedby={hintId}>
        <Primitive.Header class={resolveSlotClass(slotProps, 'header')}>
          <Primitive.DragTrigger class={resolveSlotClass(slotProps, 'dragTrigger')}><Primitive.Title class={resolveSlotClass(slotProps, 'title')}>{text.title}</Primitive.Title></Primitive.DragTrigger>
          <Primitive.CloseTrigger class={resolveSlotClass(slotProps, 'closeTrigger', 'rd-button')}>{text.closeLabel}</Primitive.CloseTrigger>
        </Primitive.Header>
        <p id={hintId} class={resolveSlotClass(slotProps, 'hint', 'rd-floating-panel-hint')}>{text.moveHint}</p>
        <Primitive.Body class={resolveSlotClass(slotProps, 'body')}>{@render children?.()}</Primitive.Body>
      </Primitive.Content>
    </Primitive.Positioner>
  </Primitive.Root>
</div>
