import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createMemo, createSignal, createUniqueId, Index, onCleanup, onMount, Show, createEffect, untrack } from 'solid-js'
import { OtpInput as Primitive } from '@destyler-kit/solid/otp-input'
import { otpComplete, otpDigitCount, otpDigits, otpLabel, otpPaste, otpEntryIndex, focusOtpEntry, watchOtpEntry, otpProposedDigits, syncOtpDigits, watchOtpReset } from './model'
import type { OTPInputProps } from './types'

export type { OTPInputProps } from './types'

export function OTPInput(props: OTPInputProps) {
  const count = createMemo(() => otpDigitCount(props.length))
  const label = createMemo(() => otpLabel(props.label))
  const id = createUniqueId()
  let element: HTMLDivElement | undefined
  const initial = otpDigits(count(), props.defaultValue)
  const [local, setLocal] = createSignal(initial)
  const digits = createMemo(() => otpDigits(count(), props.value ?? local().slice(0, count())))
  const complete = createMemo(() => otpComplete(digits()))
  onMount(() => {
    if (element) onCleanup(watchOtpReset(element, () => {
      const reset = props.value === undefined ? otpDigits(count(), initial.slice(0, count())) : digits()
      if (props.value === undefined) setLocal(reset)
      syncOtpDigits(element, reset)
    }))
  })
  const change = (next: string[]) => {
    if (props.disabled || next.every((digit, index) => digit === digits()[index])) return
    if (props.value === undefined) setLocal(next)
    props.onValueChange?.([...next])
  }
  onMount(() => { if (element) onCleanup(watchOtpEntry(element, () => ({ mode: props.entryMode, disabled: props.disabled, digits: digits(), change }))) })
  const readyRoot=createMemo(()=>resolveRootApi(props.rootProps))
  createEffect(()=>{const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,element));if(cleanup)onCleanup(cleanup)})
  return <div class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi('otp-input', props)} ref={node => { element = node }}>
    <Primitive.Root class={resolveSlotClass(props.slotProps,'root')} value={digits()} type="numeric" disabled={Boolean(props.disabled)} mask={props.mask}
      role="group" aria-labelledby={id} translations={{ inputLabel: (index, n) => `${label()} (${index + 1}/${n})` }}
      onValueChange={event => { const next = otpProposedDigits(count(), event.value); if (next) change(next) }}>
      <span id={id} class={resolveSlotClass(props.slotProps,'label','rd-otp-label')}>{label()}</span>
      <Primitive.Control class={resolveSlotClass(props.slotProps,'control')}><Index each={digits()}>{(_, index) => <Primitive.Input class={resolveSlotClass(props.slotProps,'input')} index={index}
        required={props.required} pattern="[0-9]" autocomplete={index === 0 ? 'one-time-code' : 'off'}
        onPaste={event => {
          if (props.disabled) return
          const next = otpPaste(event, digits(), index, props.entryMode)
          if (next) {
            const start = otpEntryIndex(digits(), index, props.entryMode)
            change(next)
            if (start !== index) focusOtpEntry(element, start + (event.clipboardData?.getData("text/plain").trim().length ?? 1))
          }
        }} />}</Index></Primitive.Control>
      <Show when={props.name}><input type="hidden" name={props.name} value={!props.disabled && complete() ? digits().join('') : ''} disabled={props.disabled || !complete()} /></Show>
    </Primitive.Root>
  </div>
}
