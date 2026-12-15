import { createMemo, onCleanup, onMount, For } from "solid-js"
import { useTour } from "@destyler-kit/solid/tour"
import { resolveSlotClass } from "../../styled-system/recipe-contract"
import {
  createAnchoredTourSession,
  createTourSnapshot,
  tourOptions,
  type AnchoredTourRun,
} from "./model"
import type { TourOutcome, TourProps } from "./types"

export function AnchoredTourRunView(props: {
  run: AnchoredTourRun
  slotProps?: TourProps["slotProps"]
  onEnd: (outcome: TourOutcome) => void
}) {
  let root!: HTMLDivElement
  const session = createAnchoredTourSession(props.run.launcher, (outcome) =>
    props.onEnd(outcome),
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
  const view = createMemo(() => snapshot(api()))
  const step = createMemo(() => view().step ?? props.run.steps[0])
  const action = () =>
    view().lastStep
      ? view().getActionTriggerProps({
          action: {
            label: "Finish",
            action: ({ dismiss }) => session.finish(dismiss),
          },
        })
      : view().getActionTriggerProps({
          action: { label: "Next", action: "next" },
        })
  onMount(() => session.start(root, api().start))
  onCleanup(session.dispose)
  return (
    <div ref={root}>
      <div
        {...view().getBackdropProps()}
        class={resolveSlotClass(props.slotProps, "backdrop")}
        aria-hidden="true"
      />
      <div
        {...view().getSpotlightProps()}
        class={resolveSlotClass(props.slotProps, "spotlight")}
        aria-hidden="true"
      />
      <div
        {...view().getPositionerProps()}
        hidden={!view().open}
        class={resolveSlotClass(props.slotProps, "positioner")}
      >
        <div
          {...view().getContentProps()}
          role="dialog"
          aria-modal={step().type === "dialog"}
          aria-live={undefined}
          aria-atomic={undefined}
          aria-hidden={!api().open || undefined}
          inert={!api().open}
          data-rd-anchored-tour=""
          class={resolveSlotClass(props.slotProps, "content")}
        >
          <header
            class={resolveSlotClass(props.slotProps, "header", "rd-tour-head")}
          >
            <span
              class={resolveSlotClass(props.slotProps, "progress")}
              {...view().getProgressTextProps()}
              role="status"
            >
              <span data-rd-slot="tour-progress-text">
                {Math.max(1, view().stepIndex + 1)} of {view().totalSteps}
              </span>
              <For
                each={Array.from(
                  { length: view().totalSteps },
                  (_, index) => index,
                )}
              >
                {(index) => (
                  <span
                    aria-hidden="true"
                    data-rd-slot="tour-indicator"
                    data-current={index === view().stepIndex ? "" : undefined}
                    class={resolveSlotClass(props.slotProps, "indicator")}
                  />
                )}
              </For>
            </span>
            <button
              class={resolveSlotClass(props.slotProps, "closeTrigger")}
              {...view().getCloseTriggerProps()}
            >
              Close
            </button>
          </header>
          <h2
            class={resolveSlotClass(props.slotProps, "title")}
            {...view().getTitleProps()}
          >
            {step().title}
          </h2>
          <p
            class={resolveSlotClass(props.slotProps, "description")}
            {...view().getDescriptionProps()}
          >
            {step().description}
          </p>
          <div
            class={resolveSlotClass(
              props.slotProps,
              "actions",
              "rd-tour-actions",
            )}
          >
            <button
              data-rd-slot="tour-back"
              class={resolveSlotClass(props.slotProps, "backTrigger")}
              {...view().getActionTriggerProps({
                action: { label: "Back", action: "prev" },
              })}
            >
              Back
            </button>
            <button
              data-rd-slot="tour-next"
              class={resolveSlotClass(props.slotProps, "nextTrigger")}
              {...action()}
            >
              {view().lastStep ? "Finish" : "Next"}
            </button>
          </div>
        </div>
        <div
          {...view().getArrowProps()}
          class={resolveSlotClass(props.slotProps, "arrow")}
          aria-hidden="true"
        >
          <div
            {...view().getArrowTipProps()}
            class={resolveSlotClass(props.slotProps, "arrowTip")}
          />
        </div>
      </div>
    </div>
  )
}
