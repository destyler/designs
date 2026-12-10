<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { onDestroy, untrack } from 'svelte';
  import { useTour } from '@destyler-kit/svelte/tour';
  import { createTourSession, createTourSnapshot, prepareTour, tourDialogProps, tourLabel, tourOptions, resolveAnchoredTourSteps, type AnchoredTourRun } from './model.js'
import AnchoredRun from './anchored-run.svelte'
import type { TourProps } from './types.js';

  const props: TourProps = $props();
  const id = $props.id();
  const definitions = untrack(() => props.steps)
  const steps = prepareTour(definitions);
  const anchored = definitions.some(step => step.target !== undefined)
  let run: AnchoredTourRun | undefined = $state.raw()
  const session = createTourSession();
  let dialog: HTMLDialogElement | undefined = $state();
  onDestroy(session.dispose);
  const api = useTour(() => ({ id, ...tourOptions(steps, ({ status }) => session.status(status, props.onEnd), session.stepChanged) }));
  const snapshot = createTourSnapshot();
  const view = $derived(snapshot(api()));
  const step = $derived(view.step ?? steps[0]);
  const action = $derived(view.lastStep
    ? view.getActionTriggerProps({ action: { label: 'Finish', action: ({ dismiss }) => session.finish(dismiss) } })
    : view.getActionTriggerProps({ action: { label: 'Next', action: 'next' } }));
  let wrapper: HTMLDivElement
  const readyRoot=$derived(resolveRootApi(props.rootProps,'rd-component rd-tour'))
  $effect(()=>{const callback=props.rootRef,node=wrapper;return untrack(()=>attachRootRef(callback,node))})
</script>

<div class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("tour", { size: props.size })} bind:this={wrapper}>
  <button type="button" aria-haspopup="dialog" aria-expanded={anchored ? !!run : api().open} class={resolveSlotClass(props.slotProps, 'trigger', 'rd-tour-start')} onclick={event => { if (anchored) { if (!run) run={steps:resolveAnchoredTourSteps(definitions,event.currentTarget.ownerDocument),launcher:event.currentTarget}; return } session.start(dialog,event.currentTarget,api().start) }}>
    {tourLabel(props.label)}
  </button>
  {#if run}
    <AnchoredRun {run} slotProps={props.slotProps} onEnd={outcome => {run=undefined;props.onEnd?.(outcome)}} />
  {:else if !anchored}
  <dialog class={resolveSlotClass(props.slotProps, 'content')} {...tourDialogProps(api().getContentProps())} bind:this={dialog} oncancel={session.cancel} onclose={session.close}>
    <header class={resolveSlotClass(props.slotProps, 'header', 'rd-tour-head')}>
      <span class={resolveSlotClass(props.slotProps, 'progress')} {...view.getProgressTextProps()} role="status"><span data-rd-slot="tour-progress-text">{Math.max(1, view.stepIndex + 1)} of {view.totalSteps}</span>
        {#each Array.from({length:view.totalSteps},(_,index)=>index) as index (index)}
          <span aria-hidden="true" data-rd-slot="tour-indicator" data-current={index===view.stepIndex ? '' : undefined} class={resolveSlotClass(props.slotProps,'indicator')}></span>
        {/each}
      </span>
      <button class={resolveSlotClass(props.slotProps, 'closeTrigger')} {...view.getCloseTriggerProps()}>Close</button>
    </header>
    <h2 class={resolveSlotClass(props.slotProps, 'title')} {...view.getTitleProps()}>{step.title}</h2>
    <p class={resolveSlotClass(props.slotProps, 'description')} {...view.getDescriptionProps()}>{step.description}</p>
    <div class={resolveSlotClass(props.slotProps, 'actions', 'rd-tour-actions')}>
      <button data-rd-slot="tour-back" class={resolveSlotClass(props.slotProps, 'backTrigger')} {...view.getActionTriggerProps({ action: { label: 'Back', action: 'prev' } })}>Back</button>
      <button data-rd-slot="tour-next" class={resolveSlotClass(props.slotProps, 'nextTrigger')} {...action}>{view.lastStep ? 'Finish' : 'Next'}</button>
    </div>
  </dialog>
  {/if}
</div>
