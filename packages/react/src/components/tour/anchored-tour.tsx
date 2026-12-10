import { useEffect, useRef, useState } from "react"
import { useTour } from "@destyler-kit/react"
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import {
  createAnchoredTourSession,
  createTourSnapshot,
  resolveAnchoredTourSteps,
  tourLabel,
  tourOptions,
  type AnchoredTourRun,
} from "./model"
import type { TourOutcome, TourProps } from "./types"

export function AnchoredTour(props: TourProps) {
  const [definitions] = useState(() => props.steps)
  const [run, setRun] = useState<AnchoredTourRun>()
  const root = useRef<HTMLDivElement>(null)
  const latest = useRef(props.onEnd)
  useEffect(() => {
    latest.current = props.onEnd
  }, [props.onEnd])
  useEffect(() => attachRootRef(props.rootRef, root.current), [props.rootRef])
  const readyRoot = resolveRootApi(props.rootProps, "rd-component rd-tour")
  return (
    <div
      className={readyRoot.className}
      {...readyRoot.attributes}
      {...resolveRecipeApi("tour", { size: props.size })}
      ref={root}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={!!run}
        className={resolveSlotClass(
          props.slotProps,
          "trigger",
          "rd-tour-start",
        )}
        onClick={(event) => {
          if (!run)
            setRun({
              steps: resolveAnchoredTourSteps(
                definitions,
                event.currentTarget.ownerDocument,
              ),
              launcher: event.currentTarget,
            })
        }}
      >
        {tourLabel(props.label)}
      </button>
      {run && (
        <AnchoredTourRunView
          run={run}
          slotProps={props.slotProps}
          onEnd={(outcome) => {
            setRun(undefined)
            latest.current?.(outcome)
          }}
        />
      )}
    </div>
  )
}

function AnchoredTourRunView({
  run,
  slotProps,
  onEnd,
}: {
  run: AnchoredTourRun
  slotProps: TourProps["slotProps"]
  onEnd: (outcome: TourOutcome) => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const [session] = useState(() =>
    createAnchoredTourSession(run.launcher, onEnd),
  )
  const [snapshot] = useState(createTourSnapshot)
  const api = useTour(
    tourOptions(
      run.steps,
      ({ status }) => session.status(status),
      session.stepChanged,
      true,
    ),
  )
  useEffect(() => {
    if (root.current) session.start(root.current, api.start)
    return session.dispose
  }, [session])
  const view = snapshot(api)
  const step = view.step ?? run.steps[0]
  const action = view.lastStep
    ? view.getActionTriggerProps({
        action: {
          label: "Finish",
          action: ({ dismiss }) => session.finish(dismiss),
        },
      })
    : view.getActionTriggerProps({ action: { label: "Next", action: "next" } })
  return (
    <div ref={root}>
      <div
        {...view.getBackdropProps()}
        className={resolveSlotClass(slotProps, "backdrop")}
        aria-hidden="true"
      />
      <div
        {...view.getSpotlightProps()}
        className={resolveSlotClass(slotProps, "spotlight")}
        aria-hidden="true"
      />
      <div
        {...view.getPositionerProps()}
        hidden={!view.open}
        className={resolveSlotClass(slotProps, "positioner")}
      >
        <div
          {...view.getContentProps()}
          role="dialog"
          aria-modal={step.type === "dialog"}
          aria-live={undefined}
          aria-atomic={undefined}
          aria-hidden={!api.open || undefined}
          inert={!api.open}
          data-rd-anchored-tour=""
          className={resolveSlotClass(slotProps, "content")}
        >
          <header
            className={resolveSlotClass(slotProps, "header", "rd-tour-head")}
          >
            <span
              className={resolveSlotClass(slotProps, "progress")}
              {...view.getProgressTextProps()}
              role="status"
            >
              <span data-rd-slot="tour-progress-text">
                {Math.max(1, view.stepIndex + 1)} of {view.totalSteps}
              </span>
              {Array.from({ length: view.totalSteps }, (_, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  data-rd-slot="tour-indicator"
                  data-current={index === view.stepIndex ? "" : undefined}
                  className={resolveSlotClass(slotProps, "indicator")}
                />
              ))}
            </span>
            <button
              className={resolveSlotClass(slotProps, "closeTrigger")}
              {...view.getCloseTriggerProps()}
            >
              Close
            </button>
          </header>
          <h2
            className={resolveSlotClass(slotProps, "title")}
            {...view.getTitleProps()}
          >
            {step.title}
          </h2>
          <p
            className={resolveSlotClass(slotProps, "description")}
            {...view.getDescriptionProps()}
          >
            {step.description}
          </p>
          <div
            className={resolveSlotClass(
              slotProps,
              "actions",
              "rd-tour-actions",
            )}
          >
            <button
              data-rd-slot="tour-back"
              className={resolveSlotClass(slotProps, "backTrigger")}
              {...view.getActionTriggerProps({
                action: { label: "Back", action: "prev" },
              })}
            >
              Back
            </button>
            <button
              data-rd-slot="tour-next"
              className={resolveSlotClass(slotProps, "nextTrigger")}
              {...action}
            >
              {view.lastStep ? "Finish" : "Next"}
            </button>
          </div>
        </div>
        <div
          {...view.getArrowProps()}
          className={resolveSlotClass(slotProps, "arrow")}
          aria-hidden="true"
        >
          <div
            {...view.getArrowTipProps()}
            className={resolveSlotClass(slotProps, "arrowTip")}
          />
        </div>
      </div>
    </div>
  )
}
