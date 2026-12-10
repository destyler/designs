import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createMemo, onCleanup, createEffect, untrack } from 'solid-js';
import { useTour } from '@destyler-kit/solid/tour';
import { createTourSession, prepareTour, tourDialogProps, tourLabel, tourOptions } from './model'
import type { TourProps } from './types';

export function Tour(props: TourProps) {
  const steps = prepareTour(props.steps);
  const session = createTourSession();
  let dialog: HTMLDialogElement | undefined;
  onCleanup(session.dispose);
  const api = useTour(tourOptions(steps, ({ status }) => session.status(status, props.onEnd), session.stepChanged));
  const step = createMemo(() => api().step ?? steps[0]);
  const action = () => api().lastStep
    ? api().getActionTriggerProps({ action: { label: 'Finish', action: ({ dismiss }) => session.finish(dismiss) } })
    : api().getActionTriggerProps({ action: { label: 'Next', action: 'next' } });

  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps,'rd-component rd-tour'))
  createEffect(() => { const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,wrapper));if(cleanup)onCleanup(cleanup) })
  return (
    <div class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("tour", { size: props.size })} ref={wrapper}>
      <button type="button" aria-haspopup="dialog" class={resolveSlotClass(props.slotProps, 'trigger', 'rd-tour-start')} onClick={event => session.start(dialog, event.currentTarget, api().start)}>
        {tourLabel(props.label)}
      </button>
      <dialog class={resolveSlotClass(props.slotProps, 'content')} {...tourDialogProps(api().getContentProps())} ref={dialog} on:cancel={session.cancel} on:close={session.close}>
        <header class={resolveSlotClass(props.slotProps, 'header', 'rd-tour-head')}>
          <span class={resolveSlotClass(props.slotProps, 'progress')} {...api().getProgressTextProps()} role="status">{Math.max(1, api().stepIndex + 1)} of {api().totalSteps}</span>
          <button class={resolveSlotClass(props.slotProps, 'closeTrigger')} {...api().getCloseTriggerProps()}>Close</button>
        </header>
        <h2 class={resolveSlotClass(props.slotProps, 'title')} {...api().getTitleProps()}>{step().title}</h2>
        <p class={resolveSlotClass(props.slotProps, 'description')} {...api().getDescriptionProps()}>{step().description}</p>
        <div class={resolveSlotClass(props.slotProps, 'actions', 'rd-tour-actions')}>
          <button data-rd-slot="tour-back" class={resolveSlotClass(props.slotProps, 'backTrigger')} {...api().getActionTriggerProps({ action: { label: 'Back', action: 'prev' } })}>Back</button>
          <button data-rd-slot="tour-next" class={resolveSlotClass(props.slotProps, 'nextTrigger')} {...action()}>{api().lastStep ? 'Finish' : 'Next'}</button>
        </div>
      </dialog>
    </div>
  );
}
