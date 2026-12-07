<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed } from 'vue';
import { Avatar as Primitive } from '@destyler-kit/vue';
import { resolveAvatar } from './model'
import type { AvatarProps } from './types';

const props = defineProps<AvatarProps>();
const resolved = computed(() => resolveAvatar(props));
</script>

<template>
  <Primitive.Root v-bind="resolveRecipeApi('avatar', props)" :key="resolved.source ?? ''" :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-avatar')" :role="resolved.label ? 'img' : undefined" :aria-label="resolved.label" :aria-hidden="resolved.label ? undefined : true">
    <Primitive.Image :class="resolveSlotClass(props.slotProps, 'image')" v-if="resolved.source" :src="resolved.source" alt="" aria-hidden="true" />
    <Primitive.Fallback :class="resolveSlotClass(props.slotProps, 'fallback')" aria-hidden="true">{{ resolved.text }}</Primitive.Fallback>
    <span v-if="resolved.dot" :class="resolveSlotClass(props.slotProps, 'dot', 'rd-avatar-dot')" aria-hidden="true" />
  </Primitive.Root>
</template>
