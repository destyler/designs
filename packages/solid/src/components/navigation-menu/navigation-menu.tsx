import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, For, onCleanup } from 'solid-js'
import { NavigationMenu as Primitive } from '@destyler-kit/solid/navigation-menu'
import { navigationEscape, navigationFocusOut, navigationLinkClick, navigationLinkKeys, navigationTriggerDirection, prepareNavigationMenu } from './model'
import type { NavigationMenuProps } from './types'

export function NavigationMenu(props: NavigationMenuProps) {
  const entries = createMemo(() => prepareNavigationMenu(props.label, props.items))
  return <Primitive.Root class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-navigation-menu')} {...resolveRecipeApi("navigation-menu", props)} aria-label={props.label}
    disableHoverTrigger disablePointerLeaveClose onValueChange={event => props.onValueChange?.(event.value)}>
    <Primitive.Context>{api => <Primitive.List class={resolveSlotClass(props.slotProps, 'list')} role="list"
      ref={element => {
        const keydown = (event: KeyboardEvent) => navigationTriggerDirection(event, api())
        element.addEventListener('keydown', keydown, true)
        onCleanup(() => element.removeEventListener('keydown', keydown, true))
      }} onKeyDown={event => navigationEscape(event, api())} onFocusOut={event => navigationFocusOut(event, api())}>
      <For each={entries()}>{item => <Primitive.Item class={resolveSlotClass(props.slotProps, 'item')} value={item.id} role="listitem">
        {'href' in item ? <a class={resolveSlotClass(props.slotProps, 'link')} href={item.href} aria-current={item.current ? 'page' : undefined}
          onClick={event => navigationLinkClick(event, api())} onKeyDown={navigationLinkKeys}>{item.label}</a>
          : <>
            <Primitive.Trigger class={resolveSlotClass(props.slotProps, 'trigger')} value={item.id} disabled={item.disabled}>
              {item.label}<span aria-hidden="true">⌄</span>
            </Primitive.Trigger>
            <Primitive.Content class={resolveSlotClass(props.slotProps, 'content')} value={item.id}>
              <ul class={resolveSlotClass(props.slotProps, 'panelLinks', 'rd-navigation-menu-panel-links')} role="list">
                <For each={item.links}>{link => <li>
                  <a class={resolveSlotClass(props.slotProps, 'link')} href={link.href} aria-current={link.current ? 'page' : undefined}
                    onClick={event => navigationLinkClick(event, api())} onKeyDown={navigationLinkKeys}>{link.label}</a>
                </li>}</For>
              </ul>
            </Primitive.Content>
          </>}
      </Primitive.Item>}</For>
    </Primitive.List>}</Primitive.Context>
  </Primitive.Root>
}
