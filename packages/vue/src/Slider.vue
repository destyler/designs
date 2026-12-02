<script setup lang="ts">
import { resolveRecipeApi, resolveOrientation, resolveSlotClass } from '../../shared/component-api'
import { computed } from 'vue';
import { Slider as Primitive } from '@destyler-kit/vue';
import { resolveSlider, type SliderProps } from '../../shared/Slider';

defineOptions({ inheritAttrs: false });
const props = defineProps<Omit<SliderProps, 'onValueChange'>>();
const emit = defineEmits<{ 'update:value': [value: number]; valueChange: [value: number] }>();
const resolved = computed(() => resolveSlider(props));

function onChange(event: { value: number[] }) {
  emit('update:value', event.value[0]);
  emit('valueChange', event.value[0]);
}
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(slotProps,'root','rd-component rd-slider')" v-bind="resolveRecipeApi('slider',{size,orientation})" :orientation="resolveOrientation('slider',orientation)" :min="resolved.min" :max="resolved.max" :step="resolved.step"
    :model-value="resolved.value" :default-value="resolved.defaultValue" :name="name" :disabled="disabled"
    thumb-alignment="center" @value-change="onChange">
    <Primitive.Label :class="resolveSlotClass(slotProps,'label')">{{ resolved.label }}</Primitive.Label>
    <div :class="resolveSlotClass(slotProps,'controlWrap','rd-slider-control-wrap')"><Primitive.Control :class="resolveSlotClass(slotProps,'control')">
      <Primitive.Track :class="resolveSlotClass(slotProps,'track')"><Primitive.Range :class="resolveSlotClass(slotProps,'range')" /></Primitive.Track>
      <Primitive.Thumb :class="resolveSlotClass(slotProps,'thumb')" :index="0"><Primitive.HiddenInput :disabled="disabled" /></Primitive.Thumb>
    </Primitive.Control></div>
  </Primitive.Root>
</template>
