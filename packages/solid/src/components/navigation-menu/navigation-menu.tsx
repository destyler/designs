import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createSignal, createEffect, For, onCleanup } from 'solid-js'
import { NavigationMenu as Primitive } from '@destyler-kit/solid/navigation-menu'
import { createNavigationHoverIntent, initialNavigationActive, navigationActiveTracking, navigationLinkCurrent, navigationEscape, navigationFocusOut, navigationLinkClick, navigationLinkKeys, navigationTriggerDirection, prepareNavigationMenu } from './model'
import type { NavigationMenuProps, NavigationMenuLink } from './types'

export function NavigationMenu(props: NavigationMenuProps) {
  const entries = createMemo(() => prepareNavigationMenu(props.label, props.items))
  const tracking = createMemo(() => navigationActiveTracking(entries(), props.activeId, props.defaultActiveId))
  const [localActive, setLocalActive] = createSignal(initialNavigationActive(entries(), props.defaultActiveId))
  const current = () => props.activeId !== undefined ? props.activeId : localActive()
  const intent = createNavigationHoverIntent()
  createEffect(() => intent.mode(props.triggerMode))
  onCleanup(intent.dispose)
  function select(link: NavigationMenuLink) {
    if (tracking() && props.activeId === undefined) setLocalActive(link.id)
    props.onActiveChange?.(link.id)
  }
  return <Primitive.Root class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-navigation-menu')} {...resolveRecipeApi("navigation-menu", props)} aria-label={props.label}
    disableHoverTrigger disablePointerLeaveClose onValueChange={event => { intent.changed(); props.onValueChange?.(event.value) }}>
    <Primitive.Context>{api => <Primitive.List class={resolveSlotClass(props.slotProps, 'list')} role="list"
      ref={element => {
        const keydown = (event: KeyboardEvent) => { intent.keyboard(); navigationTriggerDirection(event, api()) }
        element.addEventListener('keydown', keydown, true)
        element.addEventListener('pointerdown', intent.pointerDown, true)
        element.addEventListener('click', intent.click, true)
        onCleanup(() => {
          element.removeEventListener('keydown', keydown, true)
          element.removeEventListener('pointerdown', intent.pointerDown, true)
          element.removeEventListener('click', intent.click, true)
        })
      }} onPointerOver={event => intent.over(event, api())} onPointerOut={event => intent.out(event, api())} onKeyDown={event => navigationEscape(event, api())} onFocusOut={event => navigationFocusOut(event, api())}>
      <For each={entries()}>{item => <Primitive.Item class={resolveSlotClass(props.slotProps, 'item')} value={item.id} role="listitem">
        {'href' in item ? <a class={resolveSlotClass(props.slotProps, 'link')} href={item.href} aria-current={navigationLinkCurrent(item, tracking(), current())}
          onClick={event => navigationLinkClick(event, api(), () => select(item))} onKeyDown={navigationLinkKeys}>{item.label}</a>
          : <>
            <Primitive.Trigger class={resolveSlotClass(props.slotProps, 'trigger')} value={item.id} disabled={item.disabled}>
              {item.label}<span aria-hidden="true">⌄</span>
            </Primitive.Trigger>
            <Primitive.Content class={resolveSlotClass(props.slotProps, 'content')} value={item.id}>
              <ul class={resolveSlotClass(props.slotProps, 'panelLinks', 'rd-navigation-menu-panel-links')} role="list">
                <For each={item.links}>{link => <li>
                  <a class={resolveSlotClass(props.slotProps, 'link')} href={link.href} aria-current={navigationLinkCurrent(link, tracking(), current())}
                    onClick={event => navigationLinkClick(event, api(), () => select(link))} onKeyDown={navigationLinkKeys}>{link.label}</a>
                </li>}</For>
              </ul>
            </Primitive.Content>
          </>}
      </Primitive.Item>}</For>
    </Primitive.List>}</Primitive.Context>
  </Primitive.Root>
}
