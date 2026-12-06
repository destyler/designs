<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { Toast as Primitive, Toaster, createToaster } from '@destyler-kit/svelte/toast'
  import { bindToastHost, readyToastGroup, toastMessageView } from './model.js'
import type { ToastProps } from './types.js'
  import { validateAccessibleText } from '../../utils/accessible-text.js'

  let { controller, label = 'Notifications', slotProps, rootProps, rootRef, size }: ToastProps = $props()
  const toaster = createToaster(readyToastGroup)
  let host = $state<HTMLDivElement>()
  $effect(() => { if (host) return bindToastHost(controller, toaster, host) })
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-toast'))
  $effect(()=>{const callback=rootRef,node=host;return untrack(()=>attachRootRef(callback,node))})
</script>

<div class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("toast", { size })} bind:this={host}>
  <Toaster class={resolveSlotClass(slotProps, 'region')} {toaster} aria-label={validateAccessibleText(label, 'Toast', 'label')} aria-atomic={false}>
    {#snippet children(options)}
      {@const message = toastMessageView(options().id, options().meta)}
      <Primitive.Root class={resolveSlotClass(slotProps, 'root')} data-rd-toast-tone={message.tone} role="group" aria-atomic={false} tabindex={-1}
        aria-labelledby={message.titleId} aria-describedby={message.descriptionId}>
        <div data-rd-slot="toast-body" class={resolveSlotClass(slotProps, 'body')}>
          <Primitive.Title class={resolveSlotClass(slotProps, 'title')}>{message.title}</Primitive.Title>
          {#if message.description}<Primitive.Description class={resolveSlotClass(slotProps, 'description')}>{message.description}</Primitive.Description>{/if}
        </div>
        <Primitive.CloseTrigger class={resolveSlotClass(slotProps, 'closeTrigger')} aria-label={message.closeLabel}><span aria-hidden="true">×</span></Primitive.CloseTrigger>
      </Primitive.Root>
    {/snippet}
  </Toaster>
</div>
