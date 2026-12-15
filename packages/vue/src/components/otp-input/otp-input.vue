<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import { OtpInput as Primitive } from '@destyler-kit/vue'
import { otpComplete, otpDigitCount, otpDigits, otpLabel, otpPaste, otpEntryIndex, focusOtpEntry, watchOtpEntry, otpProposedDigits, syncOtpDigits, watchOtpReset } from './model'
import type { OTPInputProps } from './types'

const props = defineProps<Omit<OTPInputProps, 'onValueChange'>>()
const emit = defineEmits<{ 'update:value': [digits: string[]]; valueChange: [digits: string[]] }>()
const count = computed(() => otpDigitCount(props.length))
const text = computed(() => otpLabel(props.label))
const id = useId()
const element = ref<HTMLDivElement>()
const initial = otpDigits(count.value, props.defaultValue)
const local = ref(initial)
const digits = computed(() => otpDigits(count.value, props.value ?? local.value.slice(0, count.value)))
const complete = computed(() => otpComplete(digits.value))
let cleanup: (() => void) | undefined
let entryCleanup: (() => void) | undefined
onMounted(() => {
  if (element.value) entryCleanup = watchOtpEntry(element.value, () => ({ mode: props.entryMode, disabled: props.disabled, digits: digits.value, change }))
  if (element.value) cleanup = watchOtpReset(element.value, () => {
    const reset = props.value === undefined ? otpDigits(count.value, initial.slice(0, count.value)) : digits.value
    if (props.value === undefined) local.value = reset
    syncOtpDigits(element.value, reset)
  })
})
onUnmounted(() => { cleanup?.(); entryCleanup?.() })
function change(next: string[]) {
  if (props.disabled || next.every((digit, index) => digit === digits.value[index])) return
  if (props.value === undefined) local.value = next
  emit('update:value', [...next])
  emit('valueChange', [...next])
}
function nativeChange(event: { value: string[] }) {
  const next = otpProposedDigits(count.value, event.value)
  if (next) change(next)
}
function paste(event: ClipboardEvent, index: number) {
  if (props.disabled) return
  const next = otpPaste(event, digits.value, index, props.entryMode)
  if (next) {
    const start = otpEntryIndex(digits.value, index, props.entryMode)
    change(next)
    if (start !== index) focusOtpEntry(element.value, start + (event.clipboardData?.getData("text/plain").trim().length ?? 1))
  }
}
const readyRoot=computed(()=>resolveRootApi(props.rootProps))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('otp-input', props) }">
    <Primitive.Root :class="resolveSlotClass(slotProps,'root')" :model-value="digits" type="numeric" :disabled="Boolean(disabled)" :mask="mask"
      role="group" :aria-labelledby="id" :translations="{ inputLabel: (index, n) => `${text} (${index + 1}/${n})` }"
      @value-change="nativeChange">
      <span :id="id" :class="resolveSlotClass(slotProps,'label','rd-otp-label')">{{ text }}</span>
      <Primitive.Control :class="resolveSlotClass(slotProps,'control')">
        <Primitive.Input :class="resolveSlotClass(slotProps,'input')" v-for="(_, index) in digits" :key="index" :index="index" :required="required"
          pattern="[0-9]" :autocomplete="index === 0 ? 'one-time-code' : 'off'" @paste="paste($event, index)" />
      </Primitive.Control>
      <input v-if="name" type="hidden" :name="name" :value="!disabled && complete ? digits.join('') : ''" :disabled="disabled || !complete" />
    </Primitive.Root>
  </div>
</template>
