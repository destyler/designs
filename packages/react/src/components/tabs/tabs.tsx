import { useEffect, useRef } from 'react'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import type { ReactNode } from 'react'
import { Tabs as Primitive } from '@destyler-kit/react'
import { validateTabs } from './model'
import type { TabsItem, TabsProps } from './types'

export type { TabsItem, TabsProps } from './types'

export function Tabs({
  label, items, value, defaultValue,
  orientation = 'horizontal', activationMode = 'automatic',
  onValueChange, renderPanel, slotProps, rootProps, rootRef, size,
}: TabsProps & { renderPanel?: (item: TabsItem) => ReactNode }) {
  const initial = validateTabs(label, items, value, defaultValue)
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(rootProps)
  useEffect(() => attachRootRef(rootRef, wrapper.current), [rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("tabs", { size })}>
    <Primitive.Root className={resolveSlotClass(slotProps, 'root')} {...value === undefined ? {} : { value }} defaultValue={initial}
      orientation={orientation} activationMode={activationMode} loopFocus composite
      onValueChange={event => { if (event.value !== null) onValueChange?.(event.value) }}>
      <Primitive.List className={resolveSlotClass(slotProps, 'list')} aria-label={label}>
        {items.map(item => <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger')} key={item.value} value={item.value} disabled={item.disabled}><span data-rd-tab-label="">{item.label}</span></Primitive.Trigger>)}
        <Primitive.Indicator className={resolveSlotClass(slotProps, 'indicator')} aria-hidden="true" />
      </Primitive.List>
      {items.map(item => <Primitive.Content className={resolveSlotClass(slotProps, 'content')} key={item.value} value={item.value}>
        {renderPanel ? renderPanel(item) : item.content}
      </Primitive.Content>)}
    </Primitive.Root>
  </div>
}
