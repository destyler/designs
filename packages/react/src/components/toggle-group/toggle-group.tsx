import { useEffect, useRef } from 'react'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { ToggleGroup as Primitive } from '@destyler-kit/react'
import { toggleGroupModel } from './model'
import type { ToggleGroupProps } from './types'

export type { ToggleGroupItem, ToggleGroupProps } from './types'

export function ToggleGroup(props: ToggleGroupProps) {
  const model = toggleGroupModel(props)
  const wrapper=useRef<HTMLDivElement>(null)
  const readyRoot=resolveRootApi(props.rootProps,'rd-component rd-toggle-group')
  useEffect(()=>attachRootRef(props.rootRef,wrapper.current),[props.rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('toggle-group', props)}>
    <Primitive.Root className={resolveSlotClass(props.slotProps,'root')} aria-label={model.label} aria-disabled={model.disabled || undefined}
      {...(model.disabled ? { tabIndex: -1 } : {})} multiple rovingFocus value={model.value}
      defaultValue={model.defaultValue} disabled={model.disabled} orientation={props.orientation}
      loopFocus={props.loopFocus} onValueChange={({ value }) => props.onValueChange?.(value)}>
      {props.items.map(item => <Primitive.Item className={resolveSlotClass(props.slotProps,'item')} key={item.value} value={item.value} disabled={item.disabled}>{item.label}</Primitive.Item>)}
    </Primitive.Root>
  </div>
}
