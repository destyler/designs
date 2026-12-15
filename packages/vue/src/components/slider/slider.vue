<script setup lang="ts">
import { useRecipeStyles } from "../../styled-system/use-slot-recipe"
import { resolveOrientation } from "../../styled-system/recipe-contract"
import { computed } from "vue"
import { Slider as Primitive } from "@destyler-kit/vue"
import { resolveSlider } from "./model"
import type { SliderProps } from "./types"

defineOptions({ inheritAttrs: false })
const props = defineProps<Omit<SliderProps, "onValueChange">>()
const emit = defineEmits<{
  "update:value": [value: number]
  valueChange: [value: number]
}>()
const { attributes, slotClass } = useRecipeStyles("slider", props)
const resolved = computed(() => resolveSlider(props))

function onChange(event: { value: number[] }) {
  emit("update:value", event.value[0])
  emit("valueChange", event.value[0])
}
</script>

<template>
  <Primitive.Root
    :class="slotClass('root', 'rd-component rd-slider')"
    v-bind="attributes"
    :orientation="resolveOrientation('slider', orientation)"
    :min="resolved.min"
    :max="resolved.max"
    :step="resolved.step"
    :model-value="resolved.value"
    :default-value="resolved.defaultValue"
    :name="name"
    :disabled="disabled"
    thumb-alignment="contain"
    @value-change="onChange"
  >
    <Primitive.Label :class="slotClass('label')">{{
      resolved.label
    }}</Primitive.Label>
    <div :class="slotClass('controlWrap', 'rd-slider-control-wrap')">
      <Primitive.Control :class="slotClass('control')">
        <Primitive.Track :class="slotClass('track')"
          ><Primitive.Range :class="slotClass('range')"
        /></Primitive.Track>
        <Primitive.Thumb :class="slotClass('thumb')" :index="0">
          <Primitive.HiddenInput :disabled="disabled" />
          <Primitive.ValueText
            :class="slotClass('valueText')"
            aria-hidden="true"
          />
        </Primitive.Thumb>
      </Primitive.Control>
    </div>
  </Primitive.Root>
</template>
