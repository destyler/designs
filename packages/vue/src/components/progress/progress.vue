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
  <div class="rd-component" v-bind="resolveRecipeApi('progress', props)">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :model-value="resolved.value" :min="resolved.min" :max="resolved.max">
      <span :id="labelId" :class="resolveSlotClass(props.slotProps, 'label', 'rd-progress-label')">{{ resolved.label }}</span>
      <Primitive.Track :class="resolveSlotClass(props.slotProps, 'track')" :aria-labelledby="labelId">
        <Primitive.Range :class="resolveSlotClass(props.slotProps, 'range')" />
      </Primitive.Track>
    </Primitive.Root>
  </div>
</template>
