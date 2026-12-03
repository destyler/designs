import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createMemo, createEffect, onCleanup, untrack } from 'solid-js'
import { Timer as Primitive } from '@destyler-kit/solid/timer'
import { readyTimerInterval, resetReadyTimer, timerAction, timerActionLabel, timerDisplay, timerText } from './model'
import type { TimerProps } from './types'

export function Timer(props: TimerProps) {
  const text = createMemo(() => timerText(props))
  let wrapper: HTMLDivElement | undefined
  const readyRoot=createMemo(()=>resolveRootApi(props.rootProps,'rd-component rd-timer'))
  createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,wrapper));if(cleanup)onCleanup(cleanup)})
  return <div class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("timer", { size: props.size })} ref={wrapper}>
    <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} role="group" aria-label={text().label} interval={readyTimerInterval}>
      <Primitive.Context>{timer => <>
        <Primitive.Area class={resolveSlotClass(props.slotProps, 'area')} aria-live="off">{timerDisplay(timer().formattedTime)}</Primitive.Area>
        <Primitive.Control class={resolveSlotClass(props.slotProps, 'control')}>
          <Primitive.ActionTrigger action={timerAction(timer())} class={resolveSlotClass(props.slotProps, 'actionTrigger', 'rd-button')}>{timerActionLabel(timer(), text())}</Primitive.ActionTrigger>
          <button data-rd-slot="timer-reset" type="button" class={resolveSlotClass(props.slotProps, 'resetTrigger', 'rd-button')} onClick={() => resetReadyTimer(timer())}>{text().resetLabel}</button>
        </Primitive.Control>
      </>}</Primitive.Context>
    </Primitive.Root>
  </div>
}
