<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { Tooltip as Primitive } from '@destyler-kit/vue'
import { resolveSlotClass } from '../../styled-system/recipe-contract'
import Avatar from '../avatar/avatar.vue'
import { attachAvatarOverflowPolicy, avatarOverflowPositioning } from './model'
import type { AvatarGroupProps, AvatarGroupItem } from './types'

const props = defineProps<Pick<AvatarGroupProps, "size" | "slotProps"> & { hidden: readonly AvatarGroupItem[] }>()
const root = ref<HTMLDivElement>()
const open = ref(false)
const label = computed(() => `${props.hidden.length} more ${props.hidden.length === 1 ? "person" : "people"}`)
let cleanup: (() => void) | undefined
onMounted(() => { if (root.value) cleanup = attachAvatarOverflowPolicy(root.value, next => { open.value = next }) })
onUnmounted(() => cleanup?.())
</script>

<template>
  <div ref="root" class="rd-avatar-group-overflow">
    <Primitive.Root :open="open" interactive :close-on-escape="false" :close-on-click="false" :close-on-pointer-down="false" :close-on-scroll="false" :lazy-mount="false" :unmount-on-exit="false" :positioning="avatarOverflowPositioning">
      <Primitive.Trigger type="button" :class="resolveSlotClass(slotProps,'count','rd-avatar-group-count')" :aria-label="label">+{{ hidden.length }}</Primitive.Trigger>
      <Primitive.Positioner :class="resolveSlotClass(slotProps,'positioner')">
        <Primitive.Content :class="resolveSlotClass(slotProps,'content')">
          <Avatar v-for="item in hidden" :key="item.id" :alt="item.alt" :src="item.src" :fallback="item.fallback" :dot="item.dot" :size="size" />
        </Primitive.Content>
        <Primitive.Arrow :class="resolveSlotClass(slotProps,'arrow')" aria-hidden="true"><Primitive.ArrowTip :class="resolveSlotClass(slotProps,'arrowTip')" /></Primitive.Arrow>
      </Primitive.Positioner>
    </Primitive.Root>
  </div>
</template>
