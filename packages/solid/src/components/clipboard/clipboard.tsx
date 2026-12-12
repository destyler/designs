import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createEffect, createMemo, createSignal, createUniqueId, on, onCleanup, onMount, untrack } from 'solid-js'
import { Clipboard as Primitive } from '@destyler-kit/solid/clipboard'
import { attachClipboard, clipboardStatus, clipboardText } from './model'
import type { ClipboardPhase, ClipboardProps } from './types'

export function Clipboard(props: ClipboardProps) {
  let root: HTMLDivElement | undefined
  let controller: ReturnType<typeof attachClipboard> | undefined
  const id = createUniqueId()
  const [phase, setPhase] = createSignal<ClipboardPhase>('idle')
  const state = createMemo(() => clipboardText(props))
  onMount(() => {
    if (!root) return
    const instance = attachClipboard(root, setPhase)
    controller = instance
    onCleanup(() => instance.dispose())
  })
  createEffect(on(() => props.value, () => controller?.invalidate(), { defer: true }))
  const readyRoot=createMemo(()=>resolveRootApi(props.rootProps,'rd-component rd-clipboard'))
  createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,root));if(cleanup)onCleanup(cleanup)})
  return <div ref={node => { root = node }} class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi('clipboard', props)}>
    <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} ids={{ input: id }} value={state().value}>
      <Primitive.Label class={resolveSlotClass(props.slotProps, 'label')}>{state().label}</Primitive.Label>
      <Primitive.Control class={resolveSlotClass(props.slotProps, 'control')}>
        <input class={resolveSlotClass(props.slotProps, 'input')} id={id} type="text" readOnly value={state().value} data-rd-copy-value="" />
        <button class={resolveSlotClass(props.slotProps, 'copyTrigger', 'rd-button')} type="button" data-rd-copy-button="" disabled={state().value === ''} aria-disabled={phase() === 'pending' || undefined}>{state().copyLabel}</button>
      </Primitive.Control>
      <div class={resolveSlotClass(props.slotProps, 'status')} role="status" aria-live="polite">{clipboardStatus(phase(), state())}</div>
    </Primitive.Root>
  </div>
}
