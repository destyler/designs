<script setup lang="ts">
import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { Label as Primitive } from '@destyler-kit/vue'
import type { LabelProps } from '../../../../shared/Label'

defineOptions({ inheritAttrs: false })
const props = defineProps<LabelProps>()
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps,'root','rd-component')" :for="props.for">
    <slot />
  </Primitive.Root>
</template>
