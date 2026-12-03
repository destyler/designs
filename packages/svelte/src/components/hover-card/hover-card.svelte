<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { onDestroy } from 'svelte';
  import { useHoverCard } from '@destyler-kit/svelte/hover-card';
  import { createHoverCardIntent, hoverCardPart, hoverCardPositioning, hoverCardTiming, resolveHoverCard } from './model.js'
import type { HoverCardProps } from './types.js';

  const props: HoverCardProps = $props();
  const config = $derived(resolveHoverCard(props));
  const id = $props.id();
  const descriptionId = `${id}-description`;
  let open = $state(false);
  const intent = createHoverCardIntent(value => { open = value; });
  onDestroy(intent.dispose);
  const api = useHoverCard(() => ({ id, open, positioning: hoverCardPositioning, ...hoverCardTiming,
    onOpenChange: ({ open: next }) => { if (!next) intent.dismiss(); } }));
</script>

<span class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-hover-card')} {...resolveRecipeApi("hover-card", { size: props.size })}>
  <a class={resolveSlotClass(props.slotProps, 'trigger')} {...hoverCardPart(api().getTriggerProps())} href={config.href} aria-describedby={descriptionId}
    onpointerenter={event => intent.enter('trigger', event.pointerType)}
    onpointerleave={event => intent.leave('trigger', event.pointerType)}
    onfocus={intent.focus} onblur={intent.blur}
    onkeydown={event => { if (intent.escape(event.key, event.defaultPrevented, event.isComposing)) event.preventDefault(); }}>
    {config.label}
  </a>
  <span id={descriptionId} hidden>{config.title ? `${config.title}. ` : ''}{config.description}</span>
  <span {...api().getPositionerProps()} class={resolveSlotClass(props.slotProps, 'positioner')}>
    <span {...hoverCardPart(api().getContentProps())} class={resolveSlotClass(props.slotProps, 'content')} aria-hidden="true"
      onpointerenter={event => intent.enter('card', event.pointerType)}
      onpointerleave={event => intent.leave('card', event.pointerType)}>
      {#if config.title}<strong data-rd-slot="hover-title" class={resolveSlotClass(props.slotProps, 'title')}>{config.title}</strong>{/if}
      <span data-rd-slot="hover-description" class={resolveSlotClass(props.slotProps, 'description')}>{config.description}</span>
    </span>
  </span>
</span>
