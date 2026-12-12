import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createMemo, createSignal, onCleanup, onMount, createEffect, untrack } from 'solid-js'
import { Tooltip as Primitive } from '@destyler-kit/solid/tooltip'
import { attachTooltipPolicy, tooltipPositioning, tooltipText } from './model'
import type { TooltipProps } from './types'

export function Tooltip(props: TooltipProps) {
  let root: HTMLDivElement | undefined
  const [open, setOpen] = createSignal(false)
  const copy = createMemo(() => tooltipText(props))
  onMount(() => { if (root) onCleanup(attachTooltipPolicy(root, setOpen)) })
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps,'rd-component rd-tooltip'))
  createEffect(() => { const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,root));if(cleanup)onCleanup(cleanup) })
  return <div ref={node => { root = node }} class={resolveSlotClass(props.slotProps, 'root', readyRoot().className)} {...readyRoot().attributes} {...resolveRecipeApi("tooltip", { size: props.size })}>
    <Primitive.Root open={open()} interactive closeOnEscape={false} closeOnClick={false} closeOnPointerDown={false} closeOnScroll={false}
      lazyMount={false} unmountOnExit={false} positioning={tooltipPositioning}>
      <Primitive.Trigger type="button" class={resolveSlotClass(props.slotProps, 'trigger', 'rd-button')}>{copy().trigger}</Primitive.Trigger>
      <Primitive.Positioner class={resolveSlotClass(props.slotProps, 'positioner')}><Primitive.Content class={resolveSlotClass(props.slotProps, 'content')}>{copy().text}</Primitive.Content><Primitive.Arrow class={resolveSlotClass(props.slotProps, 'arrow')} aria-hidden="true"><Primitive.ArrowTip class={resolveSlotClass(props.slotProps, 'arrowTip')} /></Primitive.Arrow></Primitive.Positioner>
    </Primitive.Root>
  </div>
}
