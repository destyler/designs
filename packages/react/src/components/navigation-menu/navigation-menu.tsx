import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useEffect, useState, type ReactNode } from 'react'
import { NavigationMenu as Primitive, useNavigationMenuContext, usePresence } from '@destyler-kit/react'
import { createNavigationHoverIntent, initialNavigationActive, navigationActiveTracking, navigationLinkCurrent, navigationEscape, navigationFocusOut, navigationLinkClick, navigationLinkKeys, navigationTriggerDirection, prepareNavigationMenu } from './model'
import type { NavigationMenuProps, NavigationMenuLink } from './types'

function NavigationContent({ value, className, children }: { value: string; className?: string; children: ReactNode }) {
  const api = useNavigationMenuContext()
  const open = api.value === value
  const presence = usePresence({ present: open })
  return <div {...api.getContentProps({ value })} {...presence.getPresenceProps()} ref={presence.ref} className={className} inert={!open}>{children}</div>
}

export function NavigationMenu({ label, items, onValueChange, slotProps, size, triggerMode, activeId, defaultActiveId, onActiveChange }: NavigationMenuProps) {
  const entries = prepareNavigationMenu(label, items)
  const tracking = navigationActiveTracking(entries, activeId, defaultActiveId)
  const [localActive, setLocalActive] = useState(() => initialNavigationActive(entries, defaultActiveId))
  const current = activeId !== undefined ? activeId : localActive
  const [intent] = useState(createNavigationHoverIntent)
  useEffect(() => intent.mode(triggerMode), [intent, triggerMode])
  useEffect(() => intent.dispose, [intent])
  function select(link: NavigationMenuLink) {
    if (tracking && activeId === undefined) setLocalActive(link.id)
    onActiveChange?.(link.id)
  }
  return <Primitive.Root className={resolveSlotClass(slotProps, 'root', 'rd-component rd-navigation-menu')} {...resolveRecipeApi("navigation-menu", { size })} aria-label={label}
    disableHoverTrigger disablePointerLeaveClose onValueChange={event => { intent.changed(); onValueChange?.(event.value) }}>
    <Primitive.Context>{api => <Primitive.List className={resolveSlotClass(slotProps, 'list')} role="list"
      onPointerOver={event => intent.over(event, api)} onPointerOut={event => intent.out(event, api)}
      onPointerDownCapture={intent.pointerDown} onClickCapture={intent.click}
      onKeyDownCapture={event => { intent.keyboard(); navigationTriggerDirection(event, api) }}
      onKeyDown={event => navigationEscape(event, api)} onBlur={event => navigationFocusOut(event, api)}>
      {entries.map(item => <Primitive.Item className={resolveSlotClass(slotProps, 'item')} key={item.id} value={item.id} role="listitem">
        {'href' in item ? <a className={resolveSlotClass(slotProps, 'link')} href={item.href} aria-current={navigationLinkCurrent(item, tracking, current)}
          onClick={event => navigationLinkClick(event, api, () => select(item))} onKeyDown={navigationLinkKeys}>{item.label}</a>
          : <>
            <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger')} value={item.id} disabled={item.disabled}>
              {item.label}<span aria-hidden="true">⌄</span>
            </Primitive.Trigger>
            <NavigationContent className={resolveSlotClass(slotProps, 'content')} value={item.id}>
              <ul className={resolveSlotClass(slotProps, 'panelLinks', 'rd-navigation-menu-panel-links')} role="list">
                {item.links.map(link => <li key={link.id}>
                  <a className={resolveSlotClass(slotProps, 'link')} href={link.href} aria-current={navigationLinkCurrent(link, tracking, current)}
                    onClick={event => navigationLinkClick(event, api, () => select(link))} onKeyDown={navigationLinkKeys}>{link.label}</a>
                </li>)}
              </ul>
            </NavigationContent>
          </>}
      </Primitive.Item>)}
    </Primitive.List>}</Primitive.Context>
  </Primitive.Root>
}
