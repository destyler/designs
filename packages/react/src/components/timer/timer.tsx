import { useEffect, useRef } from 'react'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Timer as Primitive } from '@destyler-kit/react'
import { readyTimerInterval, resetReadyTimer, timerAction, timerActionLabel, timerDisplay, timerText } from './model'
import type { TimerProps } from './types'

export function Timer(props: TimerProps) {
  const text = timerText(props)
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot=resolveRootApi(props.rootProps,'rd-component rd-timer')
  useEffect(()=>attachRootRef(props.rootRef,wrapper.current),[props.rootRef])
  return <div className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("timer", { size: props.size })} ref={wrapper}>
    <Primitive.Root className={resolveSlotClass(props.slotProps, 'root')} role="group" aria-label={text.label} interval={readyTimerInterval}>
      <Primitive.Context>{timer => <>
        <Primitive.Area className={resolveSlotClass(props.slotProps, 'area')} aria-live="off">{timerDisplay(timer.formattedTime)}</Primitive.Area>
        <Primitive.Control className={resolveSlotClass(props.slotProps, 'control')}>
          <Primitive.ActionTrigger action={timerAction(timer)} className={resolveSlotClass(props.slotProps, 'actionTrigger', 'rd-button')}>{timerActionLabel(timer, text)}</Primitive.ActionTrigger>
          <button data-rd-slot="timer-reset" type="button" className={resolveSlotClass(props.slotProps, 'resetTrigger', 'rd-button')} onClick={() => resetReadyTimer(timer)}>{text.resetLabel}</button>
        </Primitive.Control>
      </>}</Primitive.Context>
    </Primitive.Root>
  </div>
}
