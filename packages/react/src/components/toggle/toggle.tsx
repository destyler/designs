import { useEffect, useRef } from 'react'
import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Toggle as Primitive } from '@destyler-kit/react'
import { validateAccessibleText } from '../../../../shared/accessible-text'
import type { ToggleProps } from '../../../../shared/Toggle'

export function Toggle({ label, pressed, defaultPressed, disabled, onPressedChange, slotProps, rootProps, rootRef }: ToggleProps) {
  const wrapper=useRef<HTMLDivElement>(null)
  const readyRoot=resolveRootApi(rootProps)
  useEffect(()=>attachRootRef(rootRef,wrapper.current),[rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes}>
    <Primitive.Root className={resolveSlotClass(slotProps,'root')} pressed={pressed} defaultPressed={defaultPressed} disabled={disabled} onPressedChange={onPressedChange}>
      {validateAccessibleText(label, 'Toggle', 'label')}
    </Primitive.Root>
  </div>
}
