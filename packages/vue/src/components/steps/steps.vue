<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, ref } from 'vue'
import { Steps as Primitive } from '@destyler-kit/vue'
import { prepareSteps, validateStepsIndex } from './model'
import type { StepsProps } from './types'

const props = defineProps<Omit<StepsProps, 'onStepChange'>>()
const emit = defineEmits<{ 'update:step': [step: number]; stepChange: [step: number] }>()
const model = computed(() => prepareSteps(props))
const count = computed(() => model.value.items.length)
const local = ref(validateStepsIndex(props.defaultStep ?? 0, count.value, 'defaultStep'))
const step = computed(() => props.step === undefined ? Math.min(local.value, count.value) : validateStepsIndex(props.step, count.value, 'step'))
function change({ step: next }: { step: number }) {
  if (props.step === undefined) local.value = next
  emit('update:step', next)
  emit('stepChange', next)
}
</script>

<template>
  <nav :class="resolveSlotClass(props.slotProps, 'root', 'rd-component')" v-bind="resolveRecipeApi('steps', props)" :aria-label="model.label">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'primitiveRoot')" :model-value="step" :count="count" @step-change="change">
      <ol :class="resolveSlotClass(props.slotProps, 'list', 'rd-steps-list')" :aria-label="model.label">
        <li :class="resolveSlotClass(props.slotProps, 'item')" v-for="(item, index) in model.items" :key="item.id" :aria-current="index === step ? 'step' : undefined"
          :data-current="index === step ? '' : undefined" :data-complete="index < step ? '' : undefined">
          {{ item.label }}
          <p v-if="item.description?.trim()" :class="resolveSlotClass(props.slotProps, 'description', 'rd-description')">{{ item.description }}</p>
        </li>
      </ol>
      <div :class="resolveSlotClass(props.slotProps, 'actions', 'rd-steps-actions')">
        <Primitive.PrevTrigger :class="resolveSlotClass(props.slotProps, 'prevTrigger', 'rd-button')">{{ model.previousLabel }}</Primitive.PrevTrigger>
        <Primitive.NextTrigger :class="resolveSlotClass(props.slotProps, 'nextTrigger', 'rd-button')">{{ step >= count - 1 ? model.finishLabel : model.nextLabel }}</Primitive.NextTrigger>
      </div>
      <div :class="resolveSlotClass(props.slotProps, 'status')" role="status">{{ step === count ? model.completedLabel : '' }}</div>
    </Primitive.Root>
  </nav>
</template>
