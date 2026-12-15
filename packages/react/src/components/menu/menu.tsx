import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useEffect, useId, useState } from 'react'
import { Menu as Primitive } from '@destyler-kit/react'
import { allowMenuTab, createMenuHoverIntent, emitMenuSelection, matchMenuClick, menuPosition, prepareMenu, preserveMenuOutsideFocus } from './model'
import type { MenuProps } from './types'

export function Menu({ trigger, items, onSelect, onOpenChange, slotProps, size, triggerMode }: MenuProps) {
  const id = useId()
  const [intent] = useState(createMenuHoverIntent)
  useEffect(() => intent.dispose, [intent])
  useEffect(() => intent.mode(triggerMode), [intent, triggerMode])
  const entries = prepareMenu(trigger, items, id)
  return <Primitive.Root positioning={menuPosition} closeOnSelect loopFocus
    onSelect={event => emitMenuSelection(entries, event.value, onSelect)}
    onOpenChange={event => { intent.changed(event.open); onOpenChange?.(event.open) }} onFocusOutside={event => { if (!intent.outside(event)) preserveMenuOutsideFocus(event) }}>
    <Primitive.Context>{api => <div className={resolveSlotClass(slotProps, 'root', 'rd-component rd-menu')} {...resolveRecipeApi("menu", { size })}
      onPointerEnter={event => intent.enter(event, api)} onPointerLeave={event => intent.leave(event, api)}
      onPointerDownCapture={intent.pointerDown} onFocusCapture={intent.focus}
      onClickCapture={event => { intent.click(event); matchMenuClick(event, api) }} onKeyDownCapture={event => { intent.keyboard(); allowMenuTab(event) }}>
      <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger')} disabled={entries.every(item => item.disabled)}>
        {trigger}<span aria-hidden="true">⌄</span>
      </Primitive.Trigger>
      <Primitive.Positioner className={resolveSlotClass(slotProps, 'positioner')}>
        <Primitive.Content className={resolveSlotClass(slotProps, 'content')}>
          {entries.map(item => <Primitive.Item className={resolveSlotClass(slotProps, 'item')} key={item.id} value={item.id} valueText={item.label} disabled={item.disabled}>
            {item.label}
          </Primitive.Item>)}
        </Primitive.Content>
      </Primitive.Positioner>
    </div>}</Primitive.Context>
  </Primitive.Root>
}
