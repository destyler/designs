<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { Label as Primitive } from '@destyler-kit/vue'
import type { LabelProps } from './types'

defineOptions({ inheritAttrs: false })
const props = defineProps<LabelProps>()
</script>

<template>
  <Primitive.Root v-bind="resolveRecipeApi('label', props)" :class="resolveSlotClass(props.slotProps,'root','rd-component')" :for="props.for">
    <slot />
  </Primitive.Root>
</template>
