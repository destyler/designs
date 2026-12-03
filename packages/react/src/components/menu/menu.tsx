import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useId } from 'react'
import { Menu as Primitive } from '@destyler-kit/react'
import { allowMenuTab, emitMenuSelection, matchMenuClick, menuPosition, prepareMenu, preserveMenuOutsideFocus } from './model'
import type { MenuProps } from './types'

export function Menu({ trigger, items, onSelect, onOpenChange, slotProps, size }: MenuProps) {
  const id = useId()
  const entries = prepareMenu(trigger, items, id)
  return <Primitive.Root positioning={menuPosition} closeOnSelect loopFocus
    onSelect={event => emitMenuSelection(entries, event.value, onSelect)}
    onOpenChange={event => onOpenChange?.(event.open)} onFocusOutside={preserveMenuOutsideFocus}>
    <Primitive.Context>{api => <div className={resolveSlotClass(slotProps, 'root', 'rd-component rd-menu')} {...resolveRecipeApi("menu", { size })}
      onClickCapture={event => matchMenuClick(event, api)} onKeyDownCapture={allowMenuTab}>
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
