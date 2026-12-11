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
  <Primitive.Root type="always" v-bind="resolveRecipeApi('scroll-area', {})" :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-scroll-area')">
    <Primitive.Viewport :class="resolveSlotClass(props.slotProps, 'viewport')" role="region" :aria-label="options.label" :style="options.style" :data-rd-orientation="options.orientation">
      <Primitive.Content :class="resolveSlotClass(props.slotProps, 'content')"><slot /></Primitive.Content>
    </Primitive.Viewport>
    <Primitive.Scrollbar v-if="options.orientation !== 'horizontal'" orientation="vertical" :class="resolveSlotClass(props.slotProps,'scrollbar')"><Primitive.Thumb orientation="vertical" :class="resolveSlotClass(props.slotProps,'thumb')"/></Primitive.Scrollbar>
    <Primitive.Scrollbar v-if="options.orientation !== 'vertical'" orientation="horizontal" :class="resolveSlotClass(props.slotProps,'scrollbar')"><Primitive.Thumb orientation="horizontal" :class="resolveSlotClass(props.slotProps,'thumb')"/></Primitive.Scrollbar>
    <Primitive.Corner v-if="options.orientation === 'both'" :class="resolveSlotClass(props.slotProps,'corner')"/>
  </Primitive.Root>
</template>
