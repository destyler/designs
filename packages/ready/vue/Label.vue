<script setup lang="ts">
import { resolveSlotClass } from '../component-api'
import { Label as Primitive } from '@destyler-kit/vue'
import type { LabelProps } from '../Label'

defineOptions({ inheritAttrs: false })
const props = defineProps<LabelProps>()
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps,'root','rd-component')" :for="props.for">
    <slot />
  </Primitive.Root>
</template>
