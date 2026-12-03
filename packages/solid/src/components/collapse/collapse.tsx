import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createMemo, For, type JSX, createEffect, onCleanup, untrack } from 'solid-js'
import { Collapse as Primitive } from '@destyler-kit/solid/collapse'
import { collapseItems, collapseValue } from '../../../../shared/Collapse'
import type { CollapseItem, CollapseProps } from '../../../../shared/Collapse'

export type { CollapseItem, CollapseProps } from '../../../../shared/Collapse'

export function Collapse(props: CollapseProps & { renderPanel?: (item: CollapseItem) => JSX.Element }) {
  const known = createMemo(() => collapseItems(props.items))
  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps))
  createEffect(() => { const callback = props.rootRef; const cleanup = untrack(() => attachRootRef(callback, wrapper)); if (cleanup) onCleanup(cleanup) })
  return <div ref={wrapper} class={readyRoot().className} {...readyRoot().attributes}>
    <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} value={collapseValue(known(), props.multiple, props.value)}
      defaultValue={props.value === undefined ? collapseValue(known(), props.multiple, props.defaultValue) : undefined}
      multiple={props.multiple} collapsible={props.collapsible} disabled={props.disabled} orientation={props.orientation ?? 'vertical'}
      onValueChange={event => props.onValueChange?.([...event.value])}>
      <For each={props.items}>{item => <Primitive.Item class={resolveSlotClass(props.slotProps, 'item')} value={item.value} disabled={Boolean(props.disabled || item.disabled)}>
        <div class={resolveSlotClass(props.slotProps, 'heading', 'rd-collapse-heading')} role="heading" aria-level={props.headingLevel ?? 3}>
          <Primitive.ItemTrigger class={resolveSlotClass(props.slotProps, 'itemTrigger')}>
            <span>{item.label}</span>
            <Primitive.ItemIndicator class={resolveSlotClass(props.slotProps, 'itemIndicator')}>⌄</Primitive.ItemIndicator>
          </Primitive.ItemTrigger>
        </div>
        <Primitive.ItemContent class={resolveSlotClass(props.slotProps, 'itemContent')}>{props.renderPanel ? props.renderPanel(item) : item.content}</Primitive.ItemContent>
      </Primitive.Item>}</For>
    </Primitive.Root>
  </div>
}
