import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import type { ReactNode } from 'react'
import { NavigationMenu as Primitive, useNavigationMenuContext, usePresence } from '@destyler-kit/react'
import { navigationEscape, navigationFocusOut, navigationLinkClick, navigationLinkKeys, navigationTriggerDirection, prepareNavigationMenu } from './model'
import type { NavigationMenuProps } from './types'

function NavigationContent({ value, className, children }: { value: string; className?: string; children: ReactNode }) {
  const api = useNavigationMenuContext()
  const open = api.value === value
  const presence = usePresence({ present: open })
  return <div {...api.getContentProps({ value })} {...presence.getPresenceProps()} ref={presence.ref} className={className} inert={!open}>{children}</div>
}

export function NavigationMenu({ label, items, onValueChange, slotProps, size }: NavigationMenuProps) {
  const entries = prepareNavigationMenu(label, items)
  return <Primitive.Root className={resolveSlotClass(slotProps, 'root', 'rd-component rd-navigation-menu')} {...resolveRecipeApi("navigation-menu", { size })} aria-label={label}
    disableHoverTrigger disablePointerLeaveClose onValueChange={event => onValueChange?.(event.value)}>
    <Primitive.Context>{api => <Primitive.List className={resolveSlotClass(slotProps, 'list')} role="list"
      onKeyDownCapture={event => navigationTriggerDirection(event, api)}
      onKeyDown={event => navigationEscape(event, api)} onBlur={event => navigationFocusOut(event, api)}>
      {entries.map(item => <Primitive.Item className={resolveSlotClass(slotProps, 'item')} key={item.id} value={item.id} role="listitem">
        {'href' in item ? <a className={resolveSlotClass(slotProps, 'link')} href={item.href} aria-current={item.current ? 'page' : undefined}
          onClick={event => navigationLinkClick(event, api)} onKeyDown={navigationLinkKeys}>{item.label}</a>
          : <>
            <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger')} value={item.id} disabled={item.disabled}>
              {item.label}<span aria-hidden="true">⌄</span>
            </Primitive.Trigger>
            <NavigationContent className={resolveSlotClass(slotProps, 'content')} value={item.id}>
              <ul className={resolveSlotClass(slotProps, 'panelLinks', 'rd-navigation-menu-panel-links')} role="list">
                {item.links.map(link => <li key={link.id}>
                  <a className={resolveSlotClass(slotProps, 'link')} href={link.href} aria-current={link.current ? 'page' : undefined}
                    onClick={event => navigationLinkClick(event, api)} onKeyDown={navigationLinkKeys}>{link.label}</a>
                </li>)}
              </ul>
            </NavigationContent>
          </>}
      </Primitive.Item>)}
    </Primitive.List>}</Primitive.Context>
  </Primitive.Root>
}
