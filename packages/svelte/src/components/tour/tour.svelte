<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { onDestroy, untrack } from 'svelte';
  import { useTour } from '@destyler-kit/svelte/tour';
  import { createTourSession, prepareTour, tourDialogProps, tourLabel, tourOptions } from './model.js'
import type { TourProps } from './types.js';

  const props: TourProps = $props();
  const id = $props.id();
  const steps = untrack(() => prepareTour(props.steps));
  const session = createTourSession();
  let dialog: HTMLDialogElement | undefined = $state();
  onDestroy(session.dispose);
  const api = useTour(() => ({ id, ...tourOptions(steps, ({ status }) => session.status(status, props.onEnd), session.stepChanged) }));
  const step = $derived(api().step ?? steps[0]);
  const action = $derived(api().lastStep
    ? api().getActionTriggerProps({ action: { label: 'Finish', action: ({ dismiss }) => session.finish(dismiss) } })
    : api().getActionTriggerProps({ action: { label: 'Next', action: 'next' } }));
  let wrapper: HTMLDivElement
  const readyRoot=$derived(resolveRootApi(props.rootProps,'rd-component rd-tour'))
  $effect(()=>{const callback=props.rootRef,node=wrapper;return untrack(()=>attachRootRef(callback,node))})
</script>

<div class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("tour", { size: props.size })} bind:this={wrapper}>
  <button type="button" aria-haspopup="dialog" class={resolveSlotClass(props.slotProps, 'trigger', 'rd-tour-start')} onclick={event => session.start(dialog, event.currentTarget, api().start)}>
    {tourLabel(props.label)}
  </button>
  <dialog class={resolveSlotClass(props.slotProps, 'content')} {...tourDialogProps(api().getContentProps())} bind:this={dialog} oncancel={session.cancel} onclose={session.close}>
    <header class={resolveSlotClass(props.slotProps, 'header', 'rd-tour-head')}>
      <span class={resolveSlotClass(props.slotProps, 'progress')} {...api().getProgressTextProps()} role="status">{Math.max(1, api().stepIndex + 1)} of {api().totalSteps}</span>
      <button class={resolveSlotClass(props.slotProps, 'closeTrigger')} {...api().getCloseTriggerProps()}>Close</button>
    </header>
    <h2 class={resolveSlotClass(props.slotProps, 'title')} {...api().getTitleProps()}>{step.title}</h2>
    <p class={resolveSlotClass(props.slotProps, 'description')} {...api().getDescriptionProps()}>{step.description}</p>
    <div class={resolveSlotClass(props.slotProps, 'actions', 'rd-tour-actions')}>
      <button data-rd-slot="tour-back" class={resolveSlotClass(props.slotProps, 'backTrigger')} {...api().getActionTriggerProps({ action: { label: 'Back', action: 'prev' } })}>Back</button>
      <button data-rd-slot="tour-next" class={resolveSlotClass(props.slotProps, 'nextTrigger')} {...action}>{api().lastStep ? 'Finish' : 'Next'}</button>
    </div>
  </dialog>
</div>
