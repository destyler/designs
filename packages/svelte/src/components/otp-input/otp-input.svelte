<script lang="ts">
  import { untrack } from 'svelte'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { onMount } from 'svelte'
  import { OtpInput as Primitive } from '@destyler-kit/svelte/otp-input'
  import { otpComplete, otpDigitCount, otpDigits, otpLabel, otpPaste, otpEntryIndex, focusOtpEntry, watchOtpEntry, otpProposedDigits, syncOtpDigits, watchOtpReset } from './model.js'
  import type { OTPInputProps } from './types.js'

  let { label, length, name, value, defaultValue, required, disabled, mask, entryMode, onValueChange, slotProps, rootProps, rootRef, size }: OTPInputProps = $props()
  const count = $derived(otpDigitCount(length))
  const text = $derived(otpLabel(label))
  const id = $props.id()
  let element: HTMLDivElement
  function initialDigits() { return otpDigits(otpDigitCount(length), defaultValue) }
  const initial = initialDigits()
  let local = $state(initial)
  const digits = $derived(otpDigits(count, value ?? local.slice(0, count)))
  const complete = $derived(otpComplete(digits))
  onMount(() => watchOtpReset(element, () => {
    const reset = value === undefined ? otpDigits(count, initial.slice(0, count)) : digits
    if (value === undefined) local = reset
    syncOtpDigits(element, reset)
  }))
  function change(next: string[]) {
    if (disabled || next.every((digit, index) => digit === digits[index])) return
    if (value === undefined) local = next
    onValueChange?.([...next])
  }
  function paste(event: ClipboardEvent, index: number) {
    if (disabled) return
    const next = otpPaste(event, digits, index, entryMode)
    if (next) {
      const start = otpEntryIndex(digits, index, entryMode)
      change(next)
      if (start !== index) focusOtpEntry(element, start + (event.clipboardData?.getData("text/plain").trim().length ?? 1))
    }
  }
  onMount(() => watchOtpEntry(element, () => ({ mode: entryMode, disabled, digits, change })))
  const readyRoot=$derived(resolveRootApi(rootProps))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi('otp-input', { size })}>
  <Primitive.Root class={resolveSlotClass(slotProps,'root')} value={digits} type="numeric" disabled={Boolean(disabled)} {mask} role="group" aria-labelledby={id}
    translations={{ inputLabel: (index, n) => `${text} (${index + 1}/${n})` }}
    onValueChange={event => { const next = otpProposedDigits(count, event.value); if (next) change(next) }}>
    <span id={id} class={resolveSlotClass(slotProps,'label','rd-otp-label')}>{text}</span>
    <Primitive.Control class={resolveSlotClass(slotProps,'control')}>
      {#each digits as _, index (index)}
        <Primitive.Input class={resolveSlotClass(slotProps,'input')} {index} {required} pattern="[0-9]" autocomplete={index === 0 ? 'one-time-code' : 'off'}
          onpaste={event => paste(event, index)} />
      {/each}
    </Primitive.Control>
    {#if name}<input type="hidden" {name} value={!disabled && complete ? digits.join('') : ''} disabled={disabled || !complete} />{/if}
  </Primitive.Root>
</div>
