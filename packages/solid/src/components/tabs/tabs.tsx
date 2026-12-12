import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createEffect, onCleanup, untrack, createMemo, For, type JSX } from 'solid-js'
import { Tabs as Primitive } from '@destyler-kit/solid/tabs'
import { validateTabs } from './model'
import type { TabsItem, TabsProps } from './types'

export type { TabsItem, TabsProps } from './types'

export function Tabs(props: TabsProps & { renderPanel?: (item: TabsItem) => JSX.Element }) {
  const initial = createMemo(() => validateTabs(props.label, props.items, props.value, props.defaultValue))
  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps))
  createEffect(() => { const callback = props.rootRef; const cleanup = untrack(() => attachRootRef(callback, wrapper)); if (cleanup) onCleanup(cleanup) })
  return <div ref={wrapper} class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("tabs", props)}>
    <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} value={props.value} defaultValue={initial()}
      orientation={props.orientation ?? 'horizontal'} activationMode={props.activationMode ?? 'automatic'} loopFocus composite
      onValueChange={event => { if (event.value !== null) props.onValueChange?.(event.value) }}>
      <Primitive.List class={resolveSlotClass(props.slotProps, 'list')} aria-label={props.label}>
        <For each={props.items}>{item => <Primitive.Trigger class={resolveSlotClass(props.slotProps, 'trigger')} value={item.value} disabled={item.disabled}><span data-rd-tab-label="">{item.label}</span></Primitive.Trigger>}</For>
        <Primitive.Indicator class={resolveSlotClass(props.slotProps, 'indicator')} aria-hidden="true" />
      </Primitive.List>
      <For each={props.items}>{item => <Primitive.Content class={resolveSlotClass(props.slotProps, 'content')} value={item.value}>
        {props.renderPanel ? props.renderPanel(item) : item.content}
      </Primitive.Content>}</For>
    </Primitive.Root>
  </div>
}
