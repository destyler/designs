import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { useEffect, useId, useRef, useState } from 'react'
import { OtpInput as Primitive } from '@destyler-kit/react'
import { otpComplete, otpDigitCount, otpDigits, otpLabel, otpPaste, otpEntryIndex, focusOtpEntry, watchOtpEntry, otpProposedDigits, syncOtpDigits, watchOtpReset } from './model'
import type { OTPInputProps } from './types'

export type { OTPInputProps } from './types'

export function OTPInput({ label, length, name, value, defaultValue, required, disabled, mask, entryMode, onValueChange, rootProps, rootRef, slotProps, size }: OTPInputProps) {
  const count = otpDigitCount(length)
  const checkedLabel = otpLabel(label)
  const id = useId()
  const element = useRef<HTMLDivElement>(null)
  const readyRoot=resolveRootApi(rootProps)
  useEffect(()=>attachRootRef(rootRef,element.current),[rootRef])
  const [initial] = useState(() => otpDigits(count, defaultValue))
  const [local, setLocal] = useState(initial)
  const digits = otpDigits(count, value ?? local.slice(0, count))
  const latest = useRef({ value, digits, count })
  latest.current = { value, digits, count }
  useEffect(() => element.current ? watchOtpReset(element.current, () => {
    const state = latest.current
    const reset = state.value === undefined ? otpDigits(state.count, initial.slice(0, state.count)) : state.digits
    if (state.value === undefined) setLocal(reset)
    syncOtpDigits(element.current, reset)
  }) : undefined, [initial])
  const change = (next: string[]) => {
    if (disabled || next.every((digit, index) => digit === digits[index])) return
    if (value === undefined) setLocal(next)
    onValueChange?.([...next])
  }
  const entryState = useRef({ mode: entryMode, disabled, digits, change })
  entryState.current = { mode: entryMode, disabled, digits, change }
  useEffect(() => element.current ? watchOtpEntry(element.current, () => entryState.current) : undefined, [])
  const complete = otpComplete(digits)
  return <div ref={element} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('otp-input', { size })}>
    <Primitive.Root className={resolveSlotClass(slotProps,'root')} value={digits} type="numeric" disabled={Boolean(disabled)} mask={mask}
      role="group" aria-labelledby={id} translations={{ inputLabel: (index, n) => `${checkedLabel} (${index + 1}/${n})` }}
      onValueChange={event => { const next = otpProposedDigits(count, event.value); if (next) change(next) }}>
      <span id={id} className={resolveSlotClass(slotProps,'label','rd-otp-label')}>{checkedLabel}</span>
      <Primitive.Control className={resolveSlotClass(slotProps,'control')}>{digits.map((_, index) => <Primitive.Input className={resolveSlotClass(slotProps,'input')} key={index} index={index}
        required={required} pattern="[0-9]" autoComplete={index === 0 ? 'one-time-code' : 'off'}
        onPaste={event => {
          if (disabled) return
          const next = otpPaste(event.nativeEvent, digits, index, entryMode)
          if (next) {
            change(next)
            const start = otpEntryIndex(digits, index, entryMode)
            if (start !== index) focusOtpEntry(element.current, start + (event.clipboardData?.getData("text/plain").trim().length ?? 1))
          }
        }} />)}</Primitive.Control>
      {name && <input type="hidden" name={name} value={!disabled && complete ? digits.join('') : ''} disabled={disabled || !complete} />}
    </Primitive.Root>
  </div>
}
