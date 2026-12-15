<script setup lang="ts">
import { computed } from 'vue'
import { resolveRecipeApi, resolveSlotClass } from '../../styled-system/recipe-contract'
import AvatarGroupOverflow from "./overflow.vue"
import Avatar from '../avatar/avatar.vue'
import { resolveAvatarGroup } from './model'
import type { AvatarGroupProps } from './types'

const props = defineProps<AvatarGroupProps>()
const resolved = computed(() => resolveAvatarGroup(props))
</script>

<template>
  <div v-bind="resolveRecipeApi('avatar-group', props)" :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-avatar-group')" role="group" :aria-label="resolved.label">
    <Avatar v-for="item in resolved.visible" :key="item.id" :alt="item.alt" :src="item.src" :fallback="item.fallback" :dot="item.dot" :size="props.size" :slot-props="{root:{className: 'rd-avatar-group-item'}}" />
    <AvatarGroupOverflow v-if="resolved.remaining && props.showOverflowTooltip" :hidden="resolved.hidden" :size="props.size" :slot-props="props.slotProps" />
    <span v-else-if="resolved.remaining" :class="resolveSlotClass(props.slotProps, 'count', 'rd-avatar-group-count')" role="img" :aria-label="`${resolved.remaining} more ${resolved.remaining === 1 ? 'person' : 'people'}`">+{{ resolved.remaining }}</span>
  </div>
</template>
