import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createSignal, createUniqueId, onCleanup, Show } from 'solid-js';
import { usePresence } from '@destyler-kit/solid/presence';
import { useHoverCard } from '@destyler-kit/solid/hover-card';
import { createHoverCardIntent, hoverCardPart, hoverCardPositioning, hoverCardTiming, resolveHoverCard } from './model'
import type { HoverCardProps } from './types';

export function HoverCard(props: HoverCardProps) {
  const config = createMemo(() => resolveHoverCard(props));
  const descriptionId = `rd-hover-description-${createUniqueId()}`;
  const [open, setOpen] = createSignal(false);
  const intent = createHoverCardIntent(setOpen);
  onCleanup(intent.dispose);
  const presence = usePresence({ get present() { return open(); } });
  const api = useHoverCard({ get open() { return open(); }, positioning: hoverCardPositioning, ...hoverCardTiming,
    onOpenChange: ({ open: next }) => { if (!next) intent.dismiss(); } });

  return (
    <span class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-hover-card')} {...resolveRecipeApi("hover-card", { size: props.size })}>
      <a class={resolveSlotClass(props.slotProps, 'trigger')} {...hoverCardPart(api().getTriggerProps())} href={config().href} aria-describedby={descriptionId}
        on:pointerenter={event => intent.enter('trigger', event.pointerType)}
        on:pointerleave={event => intent.leave('trigger', event.pointerType)}
        onFocus={intent.focus} onBlur={intent.blur}
        onKeyDown={event => { if (intent.escape(event.key, event.defaultPrevented, event.isComposing)) event.preventDefault(); }}>
        {config().label}
      </a>
      <span id={descriptionId} hidden>{config().title ? `${config().title}. ` : ''}{config().description}</span>
      <span {...api().getPositionerProps()} class={resolveSlotClass(props.slotProps, 'positioner')}>
        <span {...hoverCardPart(api().getContentProps())} {...presence().presenceProps} inert={!open()} class={resolveSlotClass(props.slotProps, 'content')} aria-hidden="true"
          on:pointerenter={event => intent.enter('card', event.pointerType)}
          on:pointerleave={event => intent.leave('card', event.pointerType)}>
          <Show when={config().title}>{title => <strong data-rd-slot="hover-title" class={resolveSlotClass(props.slotProps, 'title')}>{title()}</strong>}</Show>
          <span data-rd-slot="hover-description" class={resolveSlotClass(props.slotProps, 'description')}>{config().description}</span>
        </span>
      </span>
    </span>
  );
}
