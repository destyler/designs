import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { For, createMemo, createEffect, onCleanup, untrack } from 'solid-js'
import { ToggleGroup as Primitive } from '@destyler-kit/solid/toggle-group'
import { toggleGroupModel } from './model'
import type { ToggleGroupProps } from './types'

export type { ToggleGroupItem, ToggleGroupProps } from './types'

export function ToggleGroup(props: ToggleGroupProps) {
  const model = createMemo(() => toggleGroupModel(props))
  let wrapper:HTMLDivElement|undefined
  const readyRoot=createMemo(()=>resolveRootApi(props.rootProps,'rd-component rd-toggle-group'))
  createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,wrapper));if(cleanup)onCleanup(cleanup)})
  return <div ref={wrapper} class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi('toggle-group', props)}>
    <Primitive.Root class={resolveSlotClass(props.slotProps,'root')} aria-label={model().label} aria-disabled={model().disabled || undefined}
      {...(model().disabled ? { tabIndex: -1 } : {})} multiple rovingFocus value={model().value}
      defaultValue={model().defaultValue} disabled={model().disabled} orientation={props.orientation}
      loopFocus={props.loopFocus} onValueChange={({ value }) => props.onValueChange?.(value)}>
      <For each={props.items}>{item => <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} value={item.value} disabled={item.disabled}>{item.label}</Primitive.Item>}</For>
    </Primitive.Root>
  </div>
}
