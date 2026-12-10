<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue"
import { useTour } from "@destyler-kit/vue"
import { resolveSlotClass } from "../../styled-system/recipe-contract"
import {
  createAnchoredTourSession,
  createTourSnapshot,
  tourOptions,
  type AnchoredTourRun,
} from "./model"
import type { TourOutcome, TourProps } from "./types"
const props = defineProps<{
  run: AnchoredTourRun
  slotProps?: TourProps["slotProps"]
}>()
const emit = defineEmits<{ end: [outcome: TourOutcome] }>()
const root = ref<HTMLDivElement>()
const session = createAnchoredTourSession(props.run.launcher, (outcome) =>
  emit("end", outcome),
)
const snapshot = createTourSnapshot()
const api = useTour(
  tourOptions(
    props.run.steps,
    ({ status }) => session.status(status),
    session.stepChanged,
    true,
  ),
)
const view = computed(() => snapshot(api.value))
const step = computed(() => view.value.step ?? props.run.steps[0])
const action = computed(() =>
  view.value.lastStep
    ? view.value.getActionTriggerProps({
        action: {
          label: "Finish",
          action: ({ dismiss }) => session.finish(dismiss),
        },
      })
    : view.value.getActionTriggerProps({
        action: { label: "Next", action: "next" },
      }),
)
onMounted(() => {
  if (root.value) session.start(root.value, api.value.start)
})
onBeforeUnmount(session.dispose)
</script>

<template>
  <div ref="root">
    <div
      v-bind="view.getBackdropProps()"
      :class="resolveSlotClass(slotProps, 'backdrop')"
      aria-hidden="true"
    />
    <div
      v-bind="view.getSpotlightProps()"
      :class="resolveSlotClass(slotProps, 'spotlight')"
      aria-hidden="true"
    />
    <div
      v-bind="view.getPositionerProps()"
      :hidden="!view.open"
      :class="resolveSlotClass(slotProps, 'positioner')"
    >
      <div
        v-bind="view.getContentProps()"
        role="dialog"
        :aria-modal="step.type === 'dialog'"
        :aria-live="undefined"
        :aria-atomic="undefined"
        :aria-hidden="!api.open || undefined"
        :inert="!api.open"
        data-rd-anchored-tour=""
        :class="resolveSlotClass(slotProps, 'content')"
      >
        <header :class="resolveSlotClass(slotProps, 'header', 'rd-tour-head')">
          <span
            :class="resolveSlotClass(slotProps, 'progress')"
            v-bind="view.getProgressTextProps()"
            role="status"
          >
            <span data-rd-slot="tour-progress-text"
              >{{ Math.max(1, view.stepIndex + 1) }} of
              {{ view.totalSteps }}</span
            >
            <span
              v-for="index in view.totalSteps"
              :key="index"
              aria-hidden="true"
              data-rd-slot="tour-indicator"
              :data-current="index - 1 === view.stepIndex ? '' : undefined"
              :class="resolveSlotClass(slotProps, 'indicator')"
            />
          </span>
          <button
            :class="resolveSlotClass(slotProps, 'closeTrigger')"
            v-bind="view.getCloseTriggerProps()"
          >
            Close
          </button>
        </header>
        <h2
          :class="resolveSlotClass(slotProps, 'title')"
          v-bind="view.getTitleProps()"
        >
          {{ step.title }}
        </h2>
        <p
          :class="resolveSlotClass(slotProps, 'description')"
          v-bind="view.getDescriptionProps()"
        >
          {{ step.description }}
        </p>
        <div :class="resolveSlotClass(slotProps, 'actions', 'rd-tour-actions')">
          <button
            data-rd-slot="tour-back"
            :class="resolveSlotClass(slotProps, 'backTrigger')"
            v-bind="
              view.getActionTriggerProps({
                action: { label: 'Back', action: 'prev' },
              })
            "
          >
            Back
          </button>
          <button
            data-rd-slot="tour-next"
            :class="resolveSlotClass(slotProps, 'nextTrigger')"
            v-bind="action"
          >
            {{ view.lastStep ? "Finish" : "Next" }}
          </button>
        </div>
      </div>
      <div
        v-bind="view.getArrowProps()"
        :class="resolveSlotClass(slotProps, 'arrow')"
        aria-hidden="true"
      >
        <div
          v-bind="view.getArrowTipProps()"
          :class="resolveSlotClass(slotProps, 'arrowTip')"
        />
      </div>
    </div>
  </div>
</template>
