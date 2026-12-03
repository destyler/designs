<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, ref, useId } from 'vue'
import { ColorPicker as Primitive, parseColor } from '@destyler-kit/vue'
import { colorPickerModel, commitColorInput, handleColorInputKey, initialColor } from './model'
import type { ColorPickerProps } from './types'

defineOptions({ inheritAttrs: false })
const props = defineProps<Omit<ColorPickerProps, 'onValueChange'>>()
const emit = defineEmits<{ 'update:value': [hex: string]; valueChange: [hex: string] }>()
const local = ref(initialColor(props.defaultValue))
const model = computed(() => colorPickerModel(props, local.value))
const selected = computed(() => parseColor(model.value.color))
const id = useId()

function change(next: string) {
  if (props.disabled || next === model.value.color) return
  if (props.value === undefined) local.value = next
  emit('update:value', next)
  emit('valueChange', next)
}
function onBlur(event: FocusEvent) {
  commitColorInput(event.currentTarget as HTMLInputElement, model.value.color, change)
}
function onKeyDown(event: KeyboardEvent) {
  handleColorInputKey(event, event.currentTarget as HTMLInputElement, model.value.color, change)
}
</script>

<template>
  <Primitive.Root v-bind="resolveRecipeApi('color-picker', props)" :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-color-picker')" :model-value="selected" :disabled="props.disabled"
    @value-change="({ value }) => change(value.toString('hex'))">
    <label :class="resolveSlotClass(props.slotProps, 'label')" :for="id">{{ model.label }}</label>
    <Primitive.Control :class="resolveSlotClass(props.slotProps, 'control')">
      <input :id="id" :class="resolveSlotClass(props.slotProps, 'input', 'rd-color-hex')" type="text" :value="model.color" :disabled="props.disabled"
        autocomplete="off" :spellcheck="false" @blur="onBlur" @keydown="onKeyDown" />
      <Primitive.ValueSwatch :class="resolveSlotClass(props.slotProps, 'valueSwatch')" aria-hidden="true" />
    </Primitive.Control>
    <Primitive.SwatchGroup :class="resolveSlotClass(props.slotProps, 'swatchGroup')" v-if="model.presets.length" aria-label="Preset colors">
      <Primitive.SwatchTrigger :class="resolveSlotClass(props.slotProps, 'swatchTrigger')" v-for="preset in model.presets" :key="preset" :value="preset"
        :aria-label="`Select ${preset}`" :aria-pressed="preset === model.color" />
    </Primitive.SwatchGroup>
  </Primitive.Root>
</template>
