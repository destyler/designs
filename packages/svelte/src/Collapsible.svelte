<script lang="ts">
  import { resolveSlotClass } from '../../shared/component-api'
  import type { Snippet } from 'svelte';
  import { Collapsible as Primitive } from '@destyler-kit/svelte/collapsible';
  import type { CollapsibleProps } from '../../shared/Collapsible';
  import { validateAccessibleText } from '../../shared/accessible-text';

  let { trigger, open, defaultOpen, disabled, onOpenChange, children, slotProps }: CollapsibleProps & { children?: Snippet } = $props();
  const text = $derived(validateAccessibleText(trigger, 'Collapsible', 'trigger'));
</script>

<Primitive.Root class={resolveSlotClass(slotProps, 'root', 'rd-component')} {open} {defaultOpen} {disabled} onOpenChange={({ open: next }) => onOpenChange?.(next)}>
  <Primitive.Trigger class={resolveSlotClass(slotProps, 'trigger', 'rd-button')} {disabled}>{text}</Primitive.Trigger>
  <Primitive.Content class={resolveSlotClass(slotProps, 'content')}>{@render children?.()}</Primitive.Content>
</Primitive.Root>
