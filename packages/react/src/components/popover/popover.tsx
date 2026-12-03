import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { useId, type ReactNode, useEffect, useRef } from 'react'
import { Popover as Primitive } from '@destyler-kit/react'
import { popoverPositioning, popoverText } from '../../../../shared/Popover'
import type { PopoverProps } from '../../../../shared/Popover'

export type { PopoverProps } from '../../../../shared/Popover'

export function Popover({ trigger, title, description, closeLabel, open, defaultOpen, onOpenChange, children, slotProps, rootProps, rootRef }: PopoverProps & { children?: ReactNode }) {
  const text = popoverText(trigger, title, closeLabel, description)
  const id = useId()
  const ids = { title: `${id}-title`, description: `${id}-description` }
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(rootProps,'rd-component rd-popover')
  useEffect(() => attachRootRef(rootRef, wrapper.current), [rootRef])
  return <div className={readyRoot.className} {...readyRoot.attributes} ref={wrapper}>
    <Primitive.Root open={open} defaultOpen={defaultOpen} modal={false} portalled={false}
      positioning={popoverPositioning} ids={ids} onOpenChange={event => onOpenChange?.(event.open)}>
      <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger', 'rd-button')}>{text.trigger}</Primitive.Trigger>
      <Primitive.Positioner className={resolveSlotClass(slotProps, 'positioner')}>
        <Primitive.Content className={resolveSlotClass(slotProps, 'content')} aria-labelledby={ids.title} aria-describedby={text.description ? ids.description : undefined}>
          <Primitive.Title className={resolveSlotClass(slotProps, 'title')}>{text.title}</Primitive.Title>
          {text.description && <Primitive.Description className={resolveSlotClass(slotProps, 'description')}>{text.description}</Primitive.Description>}
          <div className={resolveSlotClass(slotProps, 'body', 'rd-popover-body')}>{children}</div>
          <Primitive.CloseTrigger className={resolveSlotClass(slotProps, 'closeTrigger', 'rd-button')} aria-label={text.closeLabel}>{text.closeLabel}</Primitive.CloseTrigger>
        </Primitive.Content>
      </Primitive.Positioner>
    </Primitive.Root>
  </div>
}
