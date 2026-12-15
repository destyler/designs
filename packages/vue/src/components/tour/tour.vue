<script setup lang="ts">
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import { computed, onBeforeUnmount, ref, shallowRef, watch } from "vue"
import { useTour } from "@destyler-kit/vue"
import {
  createTourSession,
  createTourSnapshot,
  prepareTour,
  tourDialogProps,
  tourLabel,
  tourOptions,
  resolveAnchoredTourSteps,
  type AnchoredTourRun,
} from "./model"
import AnchoredRun from "./anchored-run.vue"
import type { TourOutcome, TourProps } from "./types"

defineOptions({ inheritAttrs: false })
const props = defineProps<Omit<TourProps, "onEnd">>()
const emit = defineEmits<{ end: [outcome: TourOutcome] }>()
const definitions = props.steps
const steps = prepareTour(definitions)
const anchored = definitions.some((step) => step.target !== undefined)
const run = shallowRef<AnchoredTourRun>()
const session = createTourSession()
const dialog = ref<HTMLDialogElement>()
onBeforeUnmount(session.dispose)
const api = useTour(
  tourOptions(
    steps,
    ({ status }) => session.status(status, (outcome) => emit("end", outcome)),
    session.stepChanged,
  ),
)
const snapshot = createTourSnapshot()
const view = computed(() => snapshot(api.value))
const step = computed(() => view.value.step ?? steps[0])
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
function start(event: MouseEvent) {
  const launcher = event.currentTarget as HTMLButtonElement
  if (anchored) {
    if (!run.value)
      run.value = {
        steps: resolveAnchoredTourSteps(definitions, launcher.ownerDocument),
        launcher,
      }
    return
  }
  session.start(dialog.value, launcher, api.value.start)
}
const wrapper = ref<HTMLDivElement>()
const readyRoot = computed(() =>
  resolveRootApi(props.rootProps, "rd-component rd-tour"),
)
watch(
  [() => props.rootRef, wrapper],
  ([callback, node], _, onCleanup) => {
    const cleanup = attachRootRef(callback, node)
    if (cleanup) onCleanup(cleanup)
  },
  { flush: "post" },
)
</script>

<template>
  <div
    :class="readyRoot.className"
    v-bind="{
      ...readyRoot.attributes,
      ...resolveRecipeApi('tour', { size: props.size }),
    }"
    ref="wrapper"
  >
    <button
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="anchored ? !!run : api.open"
      :class="resolveSlotClass(props.slotProps, 'trigger', 'rd-tour-start')"
      @click="start"
    >
      {{ tourLabel(label) }}
    </button>
    <AnchoredRun
      v-if="run"
      :run="run"
      :slot-props="props.slotProps"
      @end="
        (outcome) => {
          run = undefined
          emit('end', outcome)
        }
      "
    />
    <dialog
      v-else-if="!anchored"
      :class="resolveSlotClass(props.slotProps, 'content')"
      v-bind="tourDialogProps(api.getContentProps())"
      ref="dialog"
      @cancel="session.cancel"
      @close="session.close"
    >
      <header
        :class="resolveSlotClass(props.slotProps, 'header', 'rd-tour-head')"
      >
        <span
          :class="resolveSlotClass(props.slotProps, 'progress')"
          v-bind="view.getProgressTextProps()"
          role="status"
          ><span data-rd-slot="tour-progress-text"
            >{{ Math.max(1, view.stepIndex + 1) }} of
            {{ view.totalSteps }}</span
          >
          <span
            v-for="index in view.totalSteps"
            :key="index"
            aria-hidden="true"
            data-rd-slot="tour-indicator"
            :data-current="index - 1 === view.stepIndex ? '' : undefined"
            :class="resolveSlotClass(props.slotProps, 'indicator')"
          />
        </span>
        <button
          :class="resolveSlotClass(props.slotProps, 'closeTrigger')"
          v-bind="view.getCloseTriggerProps()"
        >
          Close
        </button>
      </header>
      <h2
        :class="resolveSlotClass(props.slotProps, 'title')"
        v-bind="view.getTitleProps()"
      >
        {{ step.title }}
      </h2>
      <p
        :class="resolveSlotClass(props.slotProps, 'description')"
        v-bind="view.getDescriptionProps()"
      >
        {{ step.description }}
      </p>
      <div
        :class="resolveSlotClass(props.slotProps, 'actions', 'rd-tour-actions')"
      >
        <button
          data-rd-slot="tour-back"
          :class="resolveSlotClass(props.slotProps, 'backTrigger')"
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
          :class="resolveSlotClass(props.slotProps, 'nextTrigger')"
          v-bind="action"
        >
          {{ view.lastStep ? "Finish" : "Next" }}
        </button>
      </div>
    </dialog>
  </div>
</template>
