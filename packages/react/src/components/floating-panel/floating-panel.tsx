import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { FloatingPanel as Primitive } from '@destyler-kit/react'
import { connectFloatingPanelFocus, floatingPanelGeometry, floatingPanelText } from './model'
import type { FloatingPanelProps } from './types'

export type { FloatingPanelProps } from './types'

export function FloatingPanel({ trigger, title, moveHint, closeLabel, open, defaultOpen, onOpenChange, children, slotProps, rootProps, rootRef, size: visualSize }:
  FloatingPanelProps & { children?: ReactNode }) {
  const text = floatingPanelText(trigger, title, moveHint, closeLabel)
  const id = useId()
  const ids = { title: `${id}-title` }
  const hintId = `${id}-movement`
  const [localOpen, setLocalOpen] = useState(defaultOpen ?? false)
  // The locked React hook reapplies supplied geometry on each snapshot.
  // Reflect native updates so it cannot overwrite a move with the initial rectangle.
  const [position, setPosition] = useState(floatingPanelGeometry.position)
  const [size, setSize] = useState(floatingPanelGeometry.size)
  const expanded = open ?? localOpen
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => root.current ? connectFloatingPanelFocus(root.current) : undefined, [])

  const readyRoot = resolveRootApi(rootProps,'rd-component rd-floating-panel')
  useEffect(() => attachRootRef(rootRef, root.current), [rootRef])
  return <div className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("floating-panel", { size: visualSize })} ref={root}>
    <Primitive.Root {...floatingPanelGeometry} ids={ids} position={position} size={size} open={expanded} closeOnEscape allowOverflow={false} resizable={false}
      onPositionChange={event => setPosition(event.position)} onSizeChange={event => setSize(event.size)}
      onOpenChange={({ open: next }) => { if (open === undefined) setLocalOpen(next); onOpenChange?.(next) }}>
      <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger', 'rd-button')} aria-haspopup="dialog" aria-expanded={expanded}>{text.trigger}</Primitive.Trigger>
      <Primitive.Positioner className={resolveSlotClass(slotProps, 'positioner')}>
        <Primitive.Content className={resolveSlotClass(slotProps, 'content')} aria-describedby={hintId}>
          <Primitive.Header className={resolveSlotClass(slotProps, 'header')}>
            <Primitive.DragTrigger className={resolveSlotClass(slotProps, 'dragTrigger')}><Primitive.Title className={resolveSlotClass(slotProps, 'title')}>{text.title}</Primitive.Title></Primitive.DragTrigger>
            <Primitive.CloseTrigger className={resolveSlotClass(slotProps, 'closeTrigger', 'rd-button')}>{text.closeLabel}</Primitive.CloseTrigger>
          </Primitive.Header>
          <p id={hintId} className={resolveSlotClass(slotProps, 'hint', 'rd-floating-panel-hint')}>{text.moveHint}</p>
          <Primitive.Body className={resolveSlotClass(slotProps, 'body')}>{children}</Primitive.Body>
        </Primitive.Content>
      </Primitive.Positioner>
    </Primitive.Root>
  </div>
}
