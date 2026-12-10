<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useTour } from '@destyler-kit/vue';
import { createTourSession, prepareTour, tourDialogProps, tourLabel, tourOptions } from './model'
import type { TourOutcome, TourProps } from './types';

defineOptions({ inheritAttrs: false });
const props = defineProps<Omit<TourProps, 'onEnd'>>();
const emit = defineEmits<{ end: [outcome: TourOutcome] }>();
const steps = prepareTour(props.steps);
const session = createTourSession();
const dialog = ref<HTMLDialogElement>();
onBeforeUnmount(session.dispose);
const api = useTour(tourOptions(steps, ({ status }) => session.status(status, outcome => emit('end', outcome)), session.stepChanged));
const step = computed(() => api.value.step ?? steps[0]);
const action = computed(() => api.value.lastStep
  ? api.value.getActionTriggerProps({ action: { label: 'Finish', action: ({ dismiss }) => session.finish(dismiss) } })
  : api.value.getActionTriggerProps({ action: { label: 'Next', action: 'next' } }));
function start(event: MouseEvent) {
  session.start(dialog.value, event.currentTarget as HTMLButtonElement, api.value.start);
}
const wrapper = ref<HTMLDivElement>()
const readyRoot=computed(()=>resolveRootApi(props.rootProps,'rd-component rd-tour'))
watch([()=>props.rootRef,wrapper],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('tour', { size: props.size }) }" ref="wrapper">
    <button type="button" aria-haspopup="dialog" :class="resolveSlotClass(props.slotProps, 'trigger', 'rd-tour-start')" @click="start">{{ tourLabel(label) }}</button>
    <dialog :class="resolveSlotClass(props.slotProps, 'content')" v-bind="tourDialogProps(api.getContentProps())" ref="dialog" @cancel="session.cancel" @close="session.close">
      <header :class="resolveSlotClass(props.slotProps, 'header', 'rd-tour-head')">
        <span :class="resolveSlotClass(props.slotProps, 'progress')" v-bind="api.getProgressTextProps()" role="status">{{ Math.max(1, api.stepIndex + 1) }} of {{ api.totalSteps }}</span>
        <button :class="resolveSlotClass(props.slotProps, 'closeTrigger')" v-bind="api.getCloseTriggerProps()">Close</button>
      </header>
      <h2 :class="resolveSlotClass(props.slotProps, 'title')" v-bind="api.getTitleProps()">{{ step.title }}</h2>
      <p :class="resolveSlotClass(props.slotProps, 'description')" v-bind="api.getDescriptionProps()">{{ step.description }}</p>
      <div :class="resolveSlotClass(props.slotProps, 'actions', 'rd-tour-actions')">
        <button data-rd-slot="tour-back" :class="resolveSlotClass(props.slotProps, 'backTrigger')" v-bind="api.getActionTriggerProps({ action: { label: 'Back', action: 'prev' } })">Back</button>
        <button data-rd-slot="tour-next" :class="resolveSlotClass(props.slotProps, 'nextTrigger')" v-bind="action">{{ api.lastStep ? 'Finish' : 'Next' }}</button>
      </div>
    </dialog>
  </div>
</template>
