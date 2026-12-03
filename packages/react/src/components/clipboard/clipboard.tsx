import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { useLayoutEffect, useId, useRef, useState, useEffect } from 'react'
import { Clipboard as Primitive } from '@destyler-kit/react'
import { attachClipboard, clipboardStatus, clipboardText } from './model'
import type { ClipboardPhase, ClipboardProps } from './types'

export function Clipboard(props: ClipboardProps) {
  const root = useRef<HTMLDivElement>(null)
  const controller = useRef<ReturnType<typeof attachClipboard> | null>(null)
  const id = useId()
  const [phase, setPhase] = useState<ClipboardPhase>('idle')
  const state = clipboardText(props)
  useLayoutEffect(() => {
    if (!root.current) return
    const instance = attachClipboard(root.current, setPhase)
    controller.current = instance
    return () => { instance.dispose(); controller.current = null }
  }, [])
  useLayoutEffect(() => { controller.current?.invalidate() }, [props.value])
  const readyRoot=resolveRootApi(props.rootProps,'rd-component rd-clipboard')
  useEffect(()=>attachRootRef(props.rootRef,root.current),[props.rootRef])
  return <div ref={root} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('clipboard', props)}>
    <Primitive.Root className={resolveSlotClass(props.slotProps, 'root')} ids={{ input: id }} value={state.value}>
      <Primitive.Label className={resolveSlotClass(props.slotProps, 'label')}>{state.label}</Primitive.Label>
      <Primitive.Control className={resolveSlotClass(props.slotProps, 'control')}>
        <input className={resolveSlotClass(props.slotProps, 'input')} id={id} type="text" readOnly value={state.value} data-rd-copy-value="" />
        <button className={resolveSlotClass(props.slotProps, 'copyTrigger', 'rd-button')} type="button" data-rd-copy-button="" disabled={state.value === ''} aria-disabled={phase === 'pending' || undefined}>{state.copyLabel}</button>
      </Primitive.Control>
      <div className={resolveSlotClass(props.slotProps, 'status')} role="status" aria-live="polite">{clipboardStatus(phase, state)}</div>
    </Primitive.Root>
  </div>
}
