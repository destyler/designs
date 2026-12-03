<script setup lang="ts">
import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { Separator as Primitive } from '@destyler-kit/vue';
import type { SeparatorProps } from '../../../../shared/Separator';

defineOptions({ inheritAttrs: false });
const props = defineProps<SeparatorProps>();
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root', 'rd-component')" :orientation="props.orientation ?? 'horizontal'" />
</template>
