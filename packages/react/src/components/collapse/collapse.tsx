import { useEffect, useRef } from 'react'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import type { ReactNode } from 'react'
import { Collapse as Primitive } from '@destyler-kit/react'
import { collapseItems, collapseValue } from './model'
import type { CollapseItem, CollapseProps } from './types'

export type { CollapseItem, CollapseProps } from './types'

export function Collapse({
  items, value, defaultValue, multiple, collapsible, disabled,
  orientation = 'vertical', headingLevel = 3, onValueChange, renderPanel, slotProps, rootProps, rootRef, size,
}: CollapseProps & { renderPanel?: (item: CollapseItem) => ReactNode }) {
  const known = collapseItems(items)
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(rootProps)
  useEffect(() => attachRootRef(rootRef, wrapper.current), [rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("collapse", { size })}>
    <Primitive.Root className={resolveSlotClass(slotProps, 'root')} value={collapseValue(known, multiple, value)}
      defaultValue={value === undefined ? collapseValue(known, multiple, defaultValue) : undefined}
      multiple={multiple} collapsible={collapsible} disabled={disabled} orientation={orientation}
      onValueChange={event => onValueChange?.([...event.value])}>
      {items.map(item => <Primitive.Item className={resolveSlotClass(slotProps, 'item')} key={item.value} value={item.value} disabled={Boolean(disabled || item.disabled)}>
        <div className={resolveSlotClass(slotProps, 'heading', 'rd-collapse-heading')} role="heading" aria-level={headingLevel}>
          <Primitive.ItemTrigger className={resolveSlotClass(slotProps, 'itemTrigger')}>
            <span>{item.label}</span>
            <Primitive.ItemIndicator className={resolveSlotClass(slotProps, 'itemIndicator')}>⌄</Primitive.ItemIndicator>
          </Primitive.ItemTrigger>
        </div>
        <Primitive.ItemContent className={resolveSlotClass(slotProps, 'itemContent')}>{renderPanel ? renderPanel(item) : item.content}</Primitive.ItemContent>
      </Primitive.Item>)}
    </Primitive.Root>
  </div>
}
