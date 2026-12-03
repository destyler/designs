<script lang="ts">
  import { createSlotRecipe } from '../../styled-system/create-slot-recipe.svelte.js'
  import { createRootRef, createNativeControlRef } from '../../hooks/create-component-refs.svelte.js'
  import { untrack } from 'svelte'
  import type { DialogProps } from '../../../../shared/types.js'
  import { validateAccessibleText } from '../../../../shared/accessible-text.js'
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
  const recipe = createSlotRecipe('dialog', () => ({ rootProps, slotProps, size }))
  createRootRef(() => rootRef, () => element)
  createNativeControlRef('dialog', () => triggerRef, () => element)
</script>
<div bind:this={element} class={recipe.root.className} {...recipe.root.attributes} {...recipe.root.recipe}><Primitive.Root open={open ?? local} onOpenChange={details => { local = details.open; onOpenChange?.(local) }}>
  <Primitive.Trigger class={recipe.slotClass('trigger','rd-button')}>{accessibleTrigger}</Primitive.Trigger><Primitive.Backdrop class={recipe.slotClass('backdrop')} /><Primitive.Positioner class={recipe.slotClass('positioner')}><Primitive.Content class={recipe.slotClass('content')} aria-describedby={description ? descriptionId : undefined}><Primitive.Title class={recipe.slotClass('title')}>{accessibleTitle}</Primitive.Title>{#if description}<Primitive.Description class={recipe.slotClass('description')} id={descriptionId}>{description}</Primitive.Description>{/if}<div class={recipe.slotClass('body','rd-dialog-body')}>{@render children?.()}</div><Primitive.CloseTrigger class={recipe.slotClass('closeTrigger','rd-button')}>{accessibleClose}</Primitive.CloseTrigger></Primitive.Content></Primitive.Positioner>
</Primitive.Root></div>
