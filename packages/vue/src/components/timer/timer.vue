<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, ref, watch } from 'vue'
import { Timer as Primitive } from '@destyler-kit/vue'
import { readyTimerInterval, resetReadyTimer, timerAction, timerActionLabel, timerDisplay, timerText } from './model'
import type { TimerProps } from './types'

const props = defineProps<TimerProps>()
const text = computed(() => timerText(props))
const wrapper=ref<HTMLDivElement>()
const readyRoot=computed(()=>resolveRootApi(props.rootProps,'rd-component rd-timer'))
watch([()=>props.rootRef,wrapper],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('timer', { size: props.size }) }" ref="wrapper">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" role="group" :aria-label="text.label" :interval="readyTimerInterval">
      <Primitive.Context v-slot="timer">
        <Primitive.Area :class="resolveSlotClass(props.slotProps, 'area')" aria-live="off">{{ timerDisplay(timer.formattedTime) }}</Primitive.Area>
        <Primitive.Control :class="resolveSlotClass(props.slotProps, 'control')">
          <Primitive.ActionTrigger :action="timerAction(timer)" :class="resolveSlotClass(props.slotProps, 'actionTrigger', 'rd-button')">{{ timerActionLabel(timer, text) }}</Primitive.ActionTrigger>
          <button data-rd-slot="timer-reset" type="button" :class="resolveSlotClass(props.slotProps, 'resetTrigger', 'rd-button')" @click="resetReadyTimer(timer)">{{ text.resetLabel }}</button>
        </Primitive.Control>
      </Primitive.Context>
    </Primitive.Root>
  </div>
</template>
