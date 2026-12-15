<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Tooltip as Primitive } from '@destyler-kit/vue'
import { attachTooltipPolicy, tooltipPositioning, tooltipText } from './model'
import type { TooltipProps } from './types'

const props = defineProps<TooltipProps>()
const copy = computed(() => tooltipText(props))
const root = ref<HTMLDivElement>()
const open = ref(false)
let cleanup: (() => void) | undefined
onMounted(() => { if (root.value) cleanup = attachTooltipPolicy(root.value, value => { open.value = value }) })
onUnmounted(() => cleanup?.())
const readyRoot=computed(()=>resolveRootApi(props.rootProps,'rd-component rd-tooltip'))
watch([()=>props.rootRef,root],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="root" :class="resolveSlotClass(props.slotProps, 'root', readyRoot.className)" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('tooltip', { size: props.size }) }">
    <Primitive.Root :open="open" interactive :close-on-escape="false" :close-on-click="false" :close-on-pointer-down="false" :close-on-scroll="false"
      :lazy-mount="false" :unmount-on-exit="false" :positioning="tooltipPositioning">
      <Primitive.Trigger type="button" :class="resolveSlotClass(props.slotProps, 'trigger', 'rd-button')">{{ copy.trigger }}</Primitive.Trigger>
      <Primitive.Positioner :class="resolveSlotClass(props.slotProps, 'positioner')"><Primitive.Content :class="resolveSlotClass(props.slotProps, 'content')">{{ copy.text }}</Primitive.Content><Primitive.Arrow :class="resolveSlotClass(props.slotProps, 'arrow')" aria-hidden="true"><Primitive.ArrowTip :class="resolveSlotClass(props.slotProps, 'arrowTip')" /></Primitive.Arrow></Primitive.Positioner>
    </Primitive.Root>
  </div>
</template>
