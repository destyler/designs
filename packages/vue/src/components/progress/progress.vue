<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, useId } from 'vue';
import { Progress as Primitive } from '@destyler-kit/vue';
import { resolveProgress } from './model'
import type { ProgressProps } from './types';

const props = defineProps<ProgressProps>();
const labelId = useId();
const resolved = computed(() => resolveProgress(props));
</script>

<template>
  <Primitive.Root v-bind="resolveRecipeApi('progress', props)" :class="resolveSlotClass(props.slotProps, 'root', 'rd-component')" :model-value="resolved.value" :min="resolved.min" :max="resolved.max">
      <span :id="labelId" :class="resolveSlotClass(props.slotProps, 'label', 'rd-progress-label')">{{ resolved.label }}</span>
      <Primitive.Track :class="resolveSlotClass(props.slotProps, 'track')" :aria-labelledby="labelId">
        <Primitive.Range :class="resolveSlotClass(props.slotProps, 'range')" />
      </Primitive.Track>
      <span v-if="resolved.valueText !== null" :class="resolveSlotClass(props.slotProps, 'valueText', 'rd-progress-value')" aria-hidden="true">{{ resolved.valueText }}</span>
  </Primitive.Root>
</template>
