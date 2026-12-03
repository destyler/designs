import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, type JSX } from 'solid-js';
import { Collapsible as Primitive } from '@destyler-kit/solid';
import type { CollapsibleProps } from './types';
import { validateAccessibleText } from '../../utils/accessible-text';

export function Collapsible(props: CollapsibleProps & { children?: JSX.Element }) {
  const text = createMemo(() => validateAccessibleText(props.trigger, 'Collapsible', 'trigger'));
  return <Primitive.Root {...resolveRecipeApi("collapsible", props)} class={resolveSlotClass(props.slotProps, 'root', 'rd-component')} open={props.open} defaultOpen={props.defaultOpen} disabled={props.disabled} onOpenChange={({ open }) => props.onOpenChange?.(open)}>
    <Primitive.Trigger class={resolveSlotClass(props.slotProps, 'trigger', 'rd-button')} disabled={props.disabled}>{text()}</Primitive.Trigger>
    <Primitive.Content class={resolveSlotClass(props.slotProps, 'content')}>{props.children}</Primitive.Content>
  </Primitive.Root>;
}
