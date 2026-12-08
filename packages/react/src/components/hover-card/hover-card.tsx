import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useEffect, useId, useState } from 'react';
import { useHoverCard, usePresence } from '@destyler-kit/react';
import { createHoverCardIntent, hoverCardPart, hoverCardPositioning, hoverCardTiming, resolveHoverCard } from './model'
import type { HoverCardProps } from './types';

export function HoverCard(props: HoverCardProps) {
  const config = resolveHoverCard(props);
  const descriptionId = useId();
  const [open, setOpen] = useState(false);
  const [intent] = useState(() => createHoverCardIntent(setOpen));
  useEffect(() => intent.dispose, [intent]);
  const presence = usePresence({ present: open });
  const api = useHoverCard({ open, positioning: hoverCardPositioning, ...hoverCardTiming,
    onOpenChange: ({ open: next }) => { if (!next) intent.dismiss(); } });

  return (
    <span className={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-hover-card')} {...resolveRecipeApi("hover-card", { size: props.size })}>
      <a className={resolveSlotClass(props.slotProps, 'trigger')} {...hoverCardPart(api.getTriggerProps())} href={config.href} aria-describedby={descriptionId}
        onPointerEnter={event => intent.enter('trigger', event.pointerType)}
        onPointerLeave={event => intent.leave('trigger', event.pointerType)}
        onFocus={intent.focus} onBlur={intent.blur}
        onKeyDown={event => { if (intent.escape(event.key, event.defaultPrevented, event.nativeEvent.isComposing)) event.preventDefault(); }}>
        {config.label}
      </a>
      <span id={descriptionId} hidden>{config.title ? `${config.title}. ` : ''}{config.description}</span>
      <span {...api.getPositionerProps()} className={resolveSlotClass(props.slotProps, 'positioner')}>
        <span {...hoverCardPart(api.getContentProps())} {...presence.getPresenceProps()} ref={presence.ref} inert={!open} className={resolveSlotClass(props.slotProps, 'content')} aria-hidden="true"
          onPointerEnter={event => intent.enter('card', event.pointerType)}
          onPointerLeave={event => intent.leave('card', event.pointerType)}>
          {config.title && <strong data-rd-slot="hover-title" className={resolveSlotClass(props.slotProps, 'title')}>{config.title}</strong>}
          <span data-rd-slot="hover-description" className={resolveSlotClass(props.slotProps, 'description')}>{config.description}</span>
        </span>
      </span>
    </span>
  );
}
