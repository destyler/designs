<script lang="ts">
  import { resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api'
  import { untrack } from 'svelte'
  import type { DialogProps } from '../../shared/types'
  import { validateAccessibleText } from '../../shared/accessible-text'
  import type { Snippet } from 'svelte'
  import { Dialog as Primitive } from '@destyler-kit/svelte/dialog'
  let { trigger, title, closeLabel = 'Close', description, open, defaultOpen, onOpenChange, children, rootProps, rootRef, triggerRef, slotProps, size }: DialogProps & { children?: Snippet } = $props()
  let element:HTMLDivElement
  let local = $state(untrack(() => defaultOpen ?? false))
  // Own the optional description link; primitive presence detection runs only on open.
  const descriptionId = $props.id()
  const accessibleClose=$derived(validateAccessibleText(closeLabel,'Dialog','closeLabel'))
  const accessibleTrigger=$derived(validateAccessibleText(trigger,'Dialog','trigger'))
  const accessibleTitle=$derived(validateAccessibleText(title,'Dialog','title'))
  const root=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
  $effect(()=>{const callback=triggerRef,node=element;return untrack(()=>attachNativeRef('dialog',callback,node))})
</script>
<div bind:this={element} class={root.className} {...root.attributes} {...resolveRecipeApi('dialog',{size})}><Primitive.Root open={open ?? local} onOpenChange={details => { local = details.open; onOpenChange?.(local) }}>
  <Primitive.Trigger class={resolveSlotClass(slotProps,'trigger','rd-button')}>{accessibleTrigger}</Primitive.Trigger><Primitive.Backdrop class={resolveSlotClass(slotProps,'backdrop')} /><Primitive.Positioner class={resolveSlotClass(slotProps,'positioner')}><Primitive.Content class={resolveSlotClass(slotProps,'content')} aria-describedby={description ? descriptionId : undefined}><Primitive.Title class={resolveSlotClass(slotProps,'title')}>{accessibleTitle}</Primitive.Title>{#if description}<Primitive.Description class={resolveSlotClass(slotProps,'description')} id={descriptionId}>{description}</Primitive.Description>{/if}<div class={resolveSlotClass(slotProps,'body','rd-dialog-body')}>{@render children?.()}</div><Primitive.CloseTrigger class={resolveSlotClass(slotProps,'closeTrigger','rd-button')}>{accessibleClose}</Primitive.CloseTrigger></Primitive.Content></Primitive.Positioner>
</Primitive.Root></div>
