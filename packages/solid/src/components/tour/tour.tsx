import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import {
  createMemo,
  createSignal,
  onCleanup,
  createEffect,
  untrack,
  For,
  Show,
} from "solid-js"
import { useTour } from "@destyler-kit/solid/tour"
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
import { AnchoredTourRunView } from "./anchored-run"
import type { TourProps } from "./types"

export function Tour(props: TourProps) {
  const definitions = props.steps
  const steps = prepareTour(definitions)
  const anchored = definitions.some((step) => step.target !== undefined)
  const [run, setRun] = createSignal<AnchoredTourRun>()
  const session = createTourSession()
  let dialog: HTMLDialogElement | undefined
  onCleanup(session.dispose)
  const api = useTour(
    tourOptions(
      steps,
      ({ status }) => session.status(status, props.onEnd),
      session.stepChanged,
    ),
  )
  const snapshot = createTourSnapshot()
  const view = createMemo(() => snapshot(api()))
  const step = createMemo(() => view().step ?? steps[0])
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

  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() =>
    resolveRootApi(props.rootProps, "rd-component rd-tour"),
  )
  createEffect(() => {
    const callback = props.rootRef
    const cleanup = untrack(() => attachRootRef(callback, wrapper))
    if (cleanup) onCleanup(cleanup)
  })
  return (
    <div
      class={readyRoot().className}
      {...readyRoot().attributes}
      {...resolveRecipeApi("tour", { size: props.size })}
      ref={wrapper}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={anchored ? !!run() : api().open}
        class={resolveSlotClass(props.slotProps, "trigger", "rd-tour-start")}
        onClick={(event) => {
          if (anchored) {
            if (!run())
              setRun({
                steps: resolveAnchoredTourSteps(
                  definitions,
                  event.currentTarget.ownerDocument,
                ),
                launcher: event.currentTarget,
              })
            return
          }
          session.start(dialog, event.currentTarget, api().start)
        }}
      >
        {tourLabel(props.label)}
      </button>
      <Show when={anchored}>
        <Show when={run()} keyed>
          {(current) => (
            <AnchoredTourRunView
              run={current}
              slotProps={props.slotProps}
              onEnd={(outcome) => {
                setRun(undefined)
                props.onEnd?.(outcome)
              }}
            />
          )}
        </Show>
      </Show>
      <Show when={!anchored}>
        <dialog
          class={resolveSlotClass(props.slotProps, "content")}
          {...tourDialogProps(api().getContentProps())}
          ref={dialog}
          on:cancel={session.cancel}
          on:close={session.close}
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
        </dialog>
      </Show>
    </div>
  )
}
