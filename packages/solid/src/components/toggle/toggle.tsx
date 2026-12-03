import { createEffect, createMemo, onCleanup, untrack } from 'solid-js'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Toggle as Primitive } from '@destyler-kit/solid/toggle'
import { validateAccessibleText } from '../../utils/accessible-text'
import type { ToggleProps } from './types'

export function Toggle(props: ToggleProps) {
  // The locked Solid primitive accepts an accessor for controlled pressed state.
  let wrapper:HTMLDivElement|undefined
  const readyRoot=createMemo(()=>resolveRootApi(props.rootProps))
  createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,wrapper));if(cleanup)onCleanup(cleanup)})
  return <div ref={wrapper} class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("toggle", props)}>
    <Primitive.Root class={resolveSlotClass(props.slotProps,'root')} pressed={props.pressed === undefined ? undefined : () => props.pressed ?? false}
      defaultPressed={props.defaultPressed} disabled={props.disabled}
      onPressedChange={pressed => props.onPressedChange?.(pressed)}>
      {validateAccessibleText(props.label, 'Toggle', 'label')}
    </Primitive.Root>
  </div>
}
