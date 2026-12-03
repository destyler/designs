<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import { Clipboard as Primitive } from '@destyler-kit/vue'
import { attachClipboard, clipboardStatus, clipboardText } from './model'
import type { ClipboardPhase, ClipboardProps } from './types'

const props = defineProps<ClipboardProps>()
const root = ref<HTMLDivElement>()
let controller: ReturnType<typeof attachClipboard> | undefined
const id = useId()
const phase = ref<ClipboardPhase>('idle')
const state = computed(() => clipboardText(props))
onMounted(() => { if (root.value) controller = attachClipboard(root.value, next => { phase.value = next }) })
onUnmounted(() => controller?.dispose())
watch(() => props.value, () => controller?.invalidate(), { flush: 'sync' })
const readyRoot=computed(()=>resolveRootApi(props.rootProps,'rd-component rd-clipboard'))
watch([()=>props.rootRef,root],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="root" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('clipboard', props) }">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :ids="{ input: id }" :value="state.value">
      <Primitive.Label :class="resolveSlotClass(props.slotProps, 'label')">{{ state.label }}</Primitive.Label>
      <Primitive.Control :class="resolveSlotClass(props.slotProps, 'control')">
        <input :class="resolveSlotClass(props.slotProps, 'input')" :id="id" type="text" readonly :value="state.value" data-rd-copy-value="" />
        <button :class="resolveSlotClass(props.slotProps, 'copyTrigger', 'rd-button')" type="button" data-rd-copy-button="" :disabled="state.value === ''" :aria-disabled="phase === 'pending' || undefined">{{ state.copyLabel }}</button>
      </Primitive.Control>
      <div :class="resolveSlotClass(props.slotProps, 'status')" role="status" aria-live="polite">{{ clipboardStatus(phase, state) }}</div>
    </Primitive.Root>
  </div>
</template>
