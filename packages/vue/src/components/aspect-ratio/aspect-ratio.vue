<script setup lang="ts">
import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { AspectRatio as Primitive } from '@destyler-kit/vue';
import { validateAspectRatio } from './model'
import type { AspectRatioProps } from './types';

defineOptions({ inheritAttrs: false });
const props = defineProps<AspectRatioProps>();
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :ratio="validateAspectRatio(props.ratio)">
    <Primitive.Content :class="resolveSlotClass(props.slotProps, 'content')"><slot /></Primitive.Content>
  </Primitive.Root>
</template>
