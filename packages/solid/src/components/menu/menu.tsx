import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createUniqueId, createEffect, For, onCleanup } from 'solid-js'
import { Menu as Primitive } from '@destyler-kit/solid/menu'
import { allowMenuTab, createMenuHoverIntent, emitMenuSelection, matchMenuClick, menuPosition, prepareMenu, preserveMenuOutsideFocus } from './model'
import type { MenuProps } from './types'

export function Menu(props: MenuProps) {
  const id = createUniqueId()
  const intent = createMenuHoverIntent()
  createEffect(() => intent.mode(props.triggerMode))
  onCleanup(intent.dispose)
  const entries = createMemo(() => prepareMenu(props.trigger, props.items, id))
  return <Primitive.Root positioning={menuPosition} closeOnSelect loopFocus
    onSelect={event => emitMenuSelection(entries(), event.value, props.onSelect)}
    onOpenChange={event => { intent.changed(event.open); props.onOpenChange?.(event.open) }} onFocusOutside={event => { if (!intent.outside(event)) preserveMenuOutsideFocus(event) }}>
    <Primitive.Context>{api => <div class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-menu')} {...resolveRecipeApi("menu", props)} ref={element => {
      const click = (event: MouseEvent) => { intent.click(event); matchMenuClick(event, api()) }
      const key = (event: KeyboardEvent) => { intent.keyboard(); allowMenuTab(event) }
      element.addEventListener('click', click, true)
      element.addEventListener('keydown', key, true)
      element.addEventListener('pointerdown', intent.pointerDown, true)
      onCleanup(() => {
        element.removeEventListener('click', click, true)
        element.removeEventListener('keydown', key, true)
        element.removeEventListener('pointerdown', intent.pointerDown, true)
      })
    }} onPointerEnter={event => intent.enter(event, api())} onPointerLeave={event => intent.leave(event, api())} onFocusIn={intent.focus}>
      <Primitive.Trigger class={resolveSlotClass(props.slotProps, 'trigger')} disabled={entries().every(item => item.disabled)}>
        {props.trigger}<span aria-hidden="true">⌄</span>
      </Primitive.Trigger>
      <Primitive.Positioner class={resolveSlotClass(props.slotProps, 'positioner')}>
        <Primitive.Content class={resolveSlotClass(props.slotProps, 'content')}>
          <For each={entries()}>{item => <Primitive.Item class={resolveSlotClass(props.slotProps, 'item')} value={item.id} valueText={item.label} disabled={item.disabled}>
            {item.label}
          </Primitive.Item>}</For>
        </Primitive.Content>
      </Primitive.Positioner>
    </div>}</Primitive.Context>
  </Primitive.Root>
}
