import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { useEffect, useRef, useState } from 'react'
import { Tooltip as Primitive } from '@destyler-kit/react'
import { attachTooltipPolicy, tooltipPositioning, tooltipText } from './model'
import type { TooltipProps } from './types'

export function Tooltip(props: TooltipProps) {
  const root = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const { trigger, text } = tooltipText(props)
  useEffect(() => root.current ? attachTooltipPolicy(root.current, setOpen) : undefined, [])
  const readyRoot = resolveRootApi(props.rootProps,'rd-component rd-tooltip')
  useEffect(() => attachRootRef(props.rootRef, root.current), [props.rootRef])
  return <div ref={root} className={resolveSlotClass(props.slotProps, 'root', readyRoot.className)} {...readyRoot.attributes} {...resolveRecipeApi("tooltip", { size: props.size })}>
    <Primitive.Root open={open} interactive closeOnEscape={false} closeOnClick={false} closeOnPointerDown={false} closeOnScroll={false}
      lazyMount={false} unmountOnExit={false} positioning={tooltipPositioning}>
      <Primitive.Trigger type="button" className={resolveSlotClass(props.slotProps, 'trigger', 'rd-button')}>{trigger}</Primitive.Trigger>
      <Primitive.Positioner className={resolveSlotClass(props.slotProps, 'positioner')}><Primitive.Content className={resolveSlotClass(props.slotProps, 'content')}>{text}</Primitive.Content><Primitive.Arrow className={resolveSlotClass(props.slotProps, 'arrow')} aria-hidden="true"><Primitive.ArrowTip className={resolveSlotClass(props.slotProps, 'arrowTip')} /></Primitive.Arrow></Primitive.Positioner>
    </Primitive.Root>
  </div>
}
