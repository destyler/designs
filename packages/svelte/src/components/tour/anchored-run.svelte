<script lang="ts">
  import { onMount, onDestroy, untrack } from 'svelte'
  import { useTour } from '@destyler-kit/svelte/tour'
  import { resolveSlotClass } from '../../styled-system/recipe-contract.js'
  import { createAnchoredTourSession, createTourSnapshot, tourOptions, type AnchoredTourRun } from './model.js'
  import type { TourOutcome, TourProps } from './types.js'
  let { run, slotProps, onEnd }: { run: AnchoredTourRun; slotProps?: TourProps['slotProps']; onEnd: (outcome: TourOutcome) => void } = $props()
  const id = $props.id()
  let root: HTMLDivElement
  const session = untrack(() => createAnchoredTourSession(run.launcher, outcome => onEnd(outcome)))
  const snapshot = createTourSnapshot()
  const steps = untrack(() => run.steps)
  const api = useTour(() => ({ id, ...tourOptions(steps, ({ status }) => session.status(status), session.stepChanged, true) }))
  const view = $derived(snapshot(api()))
  const step = $derived(view.step ?? steps[0])
  const action = $derived(view.lastStep
    ? view.getActionTriggerProps({ action: { label: 'Finish', action: ({ dismiss }) => session.finish(dismiss) } })
    : view.getActionTriggerProps({ action: { label: 'Next', action: 'next' } }))
  onMount(() => session.start(root, api().start))
  onDestroy(session.dispose)
</script>

<div bind:this={root}>
  <div {...view.getBackdropProps()} class={resolveSlotClass(slotProps, 'backdrop')} aria-hidden="true"></div>
  <div {...view.getSpotlightProps()} class={resolveSlotClass(slotProps, 'spotlight')} aria-hidden="true"></div>
  <div {...view.getPositionerProps()} hidden={!view.open} class={resolveSlotClass(slotProps, 'positioner')}>
    <div {...view.getContentProps()} role="dialog" aria-modal={step.type === 'dialog'} aria-live={undefined} aria-atomic={undefined}
      aria-hidden={!api().open || undefined} inert={!api().open} data-rd-anchored-tour="" class={resolveSlotClass(slotProps, 'content')}>
      <header class={resolveSlotClass(slotProps, 'header', 'rd-tour-head')}>
        <span class={resolveSlotClass(slotProps, 'progress')} {...view.getProgressTextProps()} role="status">
          <span data-rd-slot="tour-progress-text">{Math.max(1, view.stepIndex + 1)} of {view.totalSteps}</span>
          {#each Array.from({length: view.totalSteps}, (_, index) => index) as index (index)}
            <span aria-hidden="true" data-rd-slot="tour-indicator" data-current={index === view.stepIndex ? '' : undefined} class={resolveSlotClass(slotProps, 'indicator')}></span>
          {/each}
        </span>
        <button class={resolveSlotClass(slotProps, 'closeTrigger')} {...view.getCloseTriggerProps()}>Close</button>
      </header>
      <h2 class={resolveSlotClass(slotProps, 'title')} {...view.getTitleProps()}>{step.title}</h2>
      <p class={resolveSlotClass(slotProps, 'description')} {...view.getDescriptionProps()}>{step.description}</p>
      <div class={resolveSlotClass(slotProps, 'actions', 'rd-tour-actions')}>
        <button data-rd-slot="tour-back" class={resolveSlotClass(slotProps, 'backTrigger')} {...view.getActionTriggerProps({ action: { label: 'Back', action: 'prev' } })}>Back</button>
        <button data-rd-slot="tour-next" class={resolveSlotClass(slotProps, 'nextTrigger')} {...action}>{view.lastStep ? 'Finish' : 'Next'}</button>
      </div>
    </div>
    <div {...view.getArrowProps()} class={resolveSlotClass(slotProps, 'arrow')} aria-hidden="true">
      <div {...view.getArrowTipProps()} class={resolveSlotClass(slotProps, 'arrowTip')}></div>
    </div>
  </div>
</div>
