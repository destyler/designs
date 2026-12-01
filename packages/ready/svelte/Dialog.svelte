<script lang="ts">
  import { resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../component-api'
  import { untrack } from 'svelte'
  import type { DialogProps } from '../types'
  import { validateAccessibleText } from '../accessible-text'
  import type { Snippet } from 'svelte'
  import { Dialog } from '@destyler-ui/svelte/dialog'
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
<div bind:this={element} class={root.className} {...root.attributes} {...resolveRecipeApi('dialog',{size})}><Dialog.Root open={open ?? local} onOpenChange={details => { local = details.open; onOpenChange?.(local) }}>
  <Dialog.Trigger class={resolveSlotClass(slotProps,'trigger','rd-button')}>{accessibleTrigger}</Dialog.Trigger><Dialog.Backdrop class={resolveSlotClass(slotProps,'backdrop')} /><Dialog.Positioner class={resolveSlotClass(slotProps,'positioner')}><Dialog.Content class={resolveSlotClass(slotProps,'content')} aria-describedby={description ? descriptionId : undefined}><Dialog.Title class={resolveSlotClass(slotProps,'title')}>{accessibleTitle}</Dialog.Title>{#if description}<Dialog.Description class={resolveSlotClass(slotProps,'description')} id={descriptionId}>{description}</Dialog.Description>{/if}<div class={resolveSlotClass(slotProps,'body','rd-dialog-body')}>{@render children?.()}</div><Dialog.CloseTrigger class={resolveSlotClass(slotProps,'closeTrigger','rd-button')}>{accessibleClose}</Dialog.CloseTrigger></Dialog.Content></Dialog.Positioner>
</Dialog.Root></div>
