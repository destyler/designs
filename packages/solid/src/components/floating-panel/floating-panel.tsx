import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createSignal, createUniqueId, onCleanup, onMount, type JSX, createMemo, createEffect, untrack } from 'solid-js'
import { FloatingPanel as Primitive } from '@destyler-kit/solid/floating-panel'
import { connectFloatingPanelFocus, createFloatingPanelLayout, floatingPanelGeometry, floatingPanelText } from './model'
import type { FloatingPanelProps } from './types'

export type { FloatingPanelProps } from './types'

export function FloatingPanel(props: FloatingPanelProps & { children?: JSX.Element }) {
  const text = () => floatingPanelText(props.trigger, props.title, props.moveHint, props.closeLabel)
  const id = createUniqueId()
  const ids = { title: `${id}-title` }
  const hintId = `${id}-movement`
  const [localOpen, setLocalOpen] = createSignal(props.defaultOpen ?? false)
  const expanded = () => props.open ?? localOpen()
  const [geometry, setGeometry] = createSignal(floatingPanelGeometry)
  const layout = createFloatingPanelLayout(setGeometry)
  let root: HTMLDivElement | undefined
  onMount(() => {
    if (!root) return
    onCleanup(connectFloatingPanelFocus(root))
    onCleanup(layout.connect(root))
  })

  const readyRoot = createMemo(() => resolveRootApi(props.rootProps,'rd-component rd-floating-panel'))
  createEffect(() => { const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,root));if(cleanup)onCleanup(cleanup) })
  return <div class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("floating-panel", { size: props.size })} ref={node => { root = node }}>
    <Primitive.Root {...geometry()} ids={ids} open={expanded()} closeOnEscape allowOverflow={false} resizable={false}
      onPositionChange={layout.position} onSizeChange={layout.size}
      onOpenChange={({ open: next }) => { if (props.open === undefined) setLocalOpen(next); props.onOpenChange?.(next) }}>
      <Primitive.Trigger class={resolveSlotClass(props.slotProps, 'trigger', 'rd-button')} aria-haspopup="dialog" aria-expanded={expanded()}>{text().trigger}</Primitive.Trigger>
      <Primitive.Positioner class={resolveSlotClass(props.slotProps, 'positioner')}>
        <Primitive.Content class={resolveSlotClass(props.slotProps, 'content')} aria-describedby={hintId}>
          <Primitive.Header class={resolveSlotClass(props.slotProps, 'header')}>
            <Primitive.DragTrigger class={resolveSlotClass(props.slotProps, 'dragTrigger')}><Primitive.Title class={resolveSlotClass(props.slotProps, 'title')}>{text().title}</Primitive.Title></Primitive.DragTrigger>
            <Primitive.CloseTrigger class={resolveSlotClass(props.slotProps, 'closeTrigger', 'rd-button')}>{text().closeLabel}</Primitive.CloseTrigger>
          </Primitive.Header>
          <p id={hintId} class={resolveSlotClass(props.slotProps, 'hint', 'rd-floating-panel-hint')}>{text().moveHint}</p>
          <Primitive.Body class={resolveSlotClass(props.slotProps, 'body')}>{props.children}</Primitive.Body>
        </Primitive.Content>
      </Primitive.Positioner>
    </Primitive.Root>
  </div>
}
