<script setup lang="ts">
import { resolveSlotClass } from '../component-api'
import { Separator as Primitive } from '@destyler-kit/vue';
import type { SeparatorProps } from '../Separator';

defineOptions({ inheritAttrs: false });
const props = defineProps<SeparatorProps>();
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root', 'rd-component')" :orientation="props.orientation ?? 'horizontal'" />
</template>
