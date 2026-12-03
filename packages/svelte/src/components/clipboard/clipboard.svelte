<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { onMount } from 'svelte'
  import { Clipboard as Primitive } from '@destyler-kit/svelte/clipboard'
  import { attachClipboard, clipboardStatus, clipboardText } from './model.js'
import type { ClipboardPhase, ClipboardProps } from './types.js'

  let { label, value, copyLabel, pendingMessage, copiedMessage, errorMessage, slotProps, rootProps, rootRef, size }: ClipboardProps = $props()
  let root: HTMLDivElement
  let controller: ReturnType<typeof attachClipboard> | undefined
  const id = $props.id()
  let phase = $state<ClipboardPhase>('idle')
  const copy = $derived(clipboardText({ label, value, copyLabel, pendingMessage, copiedMessage, errorMessage }))
  onMount(() => {
    const instance = attachClipboard(root, next => { phase = next })
    controller = instance
    return () => instance.dispose()
  })
  function invalidate(_value: string) { controller?.invalidate() }
  $effect(() => invalidate(value))
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-clipboard'))
  $effect(()=>{const callback=rootRef,node=root;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={root} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('clipboard', { size })}>
  <Primitive.Root class={resolveSlotClass(slotProps, 'root')} ids={{ input: id }} value={copy.value}>
    <Primitive.Label class={resolveSlotClass(slotProps, 'label')}>{copy.label}</Primitive.Label>
    <Primitive.Control class={resolveSlotClass(slotProps, 'control')}>
      <input class={resolveSlotClass(slotProps, 'input')} {id} type="text" readonly value={copy.value} data-rd-copy-value="" />
      <button class={resolveSlotClass(slotProps, 'copyTrigger', 'rd-button')} type="button" data-rd-copy-button="" disabled={copy.value === ''} aria-disabled={phase === 'pending' || undefined}>{copy.copyLabel}</button>
    </Primitive.Control>
    <div class={resolveSlotClass(slotProps, 'status')} role="status" aria-live="polite">{clipboardStatus(phase, copy)}</div>
  </Primitive.Root>
</div>
