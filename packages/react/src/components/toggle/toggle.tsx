import { useEffect, useRef } from 'react'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Toggle as Primitive } from '@destyler-kit/react'
import { validateAccessibleText } from '../../utils/accessible-text'
import type { ToggleProps } from './types'

export function Toggle({ label, pressed, defaultPressed, disabled, onPressedChange, slotProps, rootProps, rootRef, size, variant }: ToggleProps) {
  const wrapper=useRef<HTMLDivElement>(null)
  const readyRoot=resolveRootApi(rootProps)
  useEffect(()=>attachRootRef(rootRef,wrapper.current),[rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("toggle", { size, variant })}>
    <Primitive.Root className={resolveSlotClass(slotProps,'root')} pressed={pressed} defaultPressed={defaultPressed} disabled={disabled} onPressedChange={onPressedChange}>
      {validateAccessibleText(label, 'Toggle', 'label')}
    </Primitive.Root>
  </div>
}
