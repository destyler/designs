import { useEffect, useRef } from 'react'
import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import type { ReactNode } from 'react'
import { Tabs as Primitive } from '@destyler-kit/react'
import { validateTabs } from '../../../../shared/Tabs.model'
import type { TabsItem, TabsProps } from '../../../../shared/Tabs.types'

export type { TabsItem, TabsProps } from '../../../../shared/Tabs.types'

export function Tabs({
  label, items, value, defaultValue,
  orientation = 'horizontal', activationMode = 'automatic',
  onValueChange, renderPanel, slotProps, rootProps, rootRef,
}: TabsProps & { renderPanel?: (item: TabsItem) => ReactNode }) {
  const initial = validateTabs(label, items, value, defaultValue)
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(rootProps)
  useEffect(() => attachRootRef(rootRef, wrapper.current), [rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes}>
    <Primitive.Root className={resolveSlotClass(slotProps, 'root')} {...value === undefined ? {} : { value }} defaultValue={initial}
      orientation={orientation} activationMode={activationMode} loopFocus composite
      onValueChange={event => { if (event.value !== null) onValueChange?.(event.value) }}>
      <Primitive.List className={resolveSlotClass(slotProps, 'list')} aria-label={label}>
        {items.map(item => <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger')} key={item.value} value={item.value} disabled={item.disabled}>{item.label}</Primitive.Trigger>)}
      </Primitive.List>
      {items.map(item => <Primitive.Content className={resolveSlotClass(slotProps, 'content')} key={item.value} value={item.value}>
        {renderPanel ? renderPanel(item) : item.content}
      </Primitive.Content>)}
    </Primitive.Root>
  </div>
}
