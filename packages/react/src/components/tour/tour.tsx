import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { useEffect, useRef, useState } from 'react';
import { useTour } from '@destyler-kit/react';
import { createTourSession, prepareTour, tourDialogProps, tourLabel, tourOptions } from './model'
import type { TourProps } from './types';

export function Tour(props: TourProps) {
  const [steps] = useState(() => prepareTour(props.steps));
  const [session] = useState(createTourSession);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => session.dispose, [session]);
  const api = useTour(tourOptions(steps, ({ status }) => session.status(status, props.onEnd), session.stepChanged));
  const step = api.step ?? steps[0];
  const action = api.lastStep
    ? api.getActionTriggerProps({ action: { label: 'Finish', action: ({ dismiss }) => session.finish(dismiss) } })
    : api.getActionTriggerProps({ action: { label: 'Next', action: 'next' } });

  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(props.rootProps,'rd-component rd-tour')
  useEffect(() => attachRootRef(props.rootRef, wrapper.current), [props.rootRef])
  return (
    <div className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("tour", { size: props.size })} ref={wrapper}>
      <button type="button" aria-haspopup="dialog" className={resolveSlotClass(props.slotProps, 'trigger', 'rd-tour-start')} onClick={event => session.start(dialog.current, event.currentTarget, api.start)}>
        {tourLabel(props.label)}
      </button>
      <dialog className={resolveSlotClass(props.slotProps, 'content')} {...tourDialogProps(api.getContentProps())} ref={dialog} onCancel={session.cancel} onClose={session.close}>
        <header className={resolveSlotClass(props.slotProps, 'header', 'rd-tour-head')}>
          <span className={resolveSlotClass(props.slotProps, 'progress')} {...api.getProgressTextProps()} role="status">{Math.max(1, api.stepIndex + 1)} of {api.totalSteps}</span>
          <button className={resolveSlotClass(props.slotProps, 'closeTrigger')} {...api.getCloseTriggerProps()}>Close</button>
        </header>
        <h2 className={resolveSlotClass(props.slotProps, 'title')} {...api.getTitleProps()}>{step.title}</h2>
        <p className={resolveSlotClass(props.slotProps, 'description')} {...api.getDescriptionProps()}>{step.description}</p>
        <div className={resolveSlotClass(props.slotProps, 'actions', 'rd-tour-actions')}>
          <button data-rd-slot="tour-back" className={resolveSlotClass(props.slotProps, 'backTrigger')} {...api.getActionTriggerProps({ action: { label: 'Back', action: 'prev' } })}>Back</button>
          <button data-rd-slot="tour-next" className={resolveSlotClass(props.slotProps, 'nextTrigger')} {...action}>{api.lastStep ? 'Finish' : 'Next'}</button>
        </div>
      </dialog>
    </div>
  );
}
