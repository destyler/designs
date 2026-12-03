<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed } from 'vue'
import { ScrollArea as Primitive } from '@destyler-kit/vue'
import { scrollAreaOptions } from './model'
import type { ScrollAreaProps } from './types'

const props = defineProps<ScrollAreaProps>()
const options = computed(() => scrollAreaOptions(props))
</script>

<template>
  <Primitive.Root v-bind="resolveRecipeApi('scroll-area', {})" :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-scroll-area')">
    <Primitive.Viewport :class="resolveSlotClass(props.slotProps, 'viewport')" role="region" :aria-label="options.label" :style="options.style" :data-rd-orientation="options.orientation">
      <Primitive.Content :class="resolveSlotClass(props.slotProps, 'content')"><slot /></Primitive.Content>
    </Primitive.Viewport>
  </Primitive.Root>
</template>
