import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import type { ReactNode } from 'react';
import { Collapsible as Primitive } from '@destyler-kit/react';
import type { CollapsibleProps } from './types';
import { validateAccessibleText } from '../../utils/accessible-text';

export function Collapsible({ trigger, open, defaultOpen, disabled, onOpenChange, children, slotProps, size }: CollapsibleProps & { children?: ReactNode }) {
  const text = validateAccessibleText(trigger, 'Collapsible', 'trigger');
  return <Primitive.Root {...resolveRecipeApi("collapsible", { size })} className={resolveSlotClass(slotProps, 'root', 'rd-component')} open={open} defaultOpen={defaultOpen} disabled={disabled} onOpenChange={({ open: next }) => onOpenChange?.(next)}>
    <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger', 'rd-button')} disabled={disabled}>{text}</Primitive.Trigger>
    <Primitive.Content className={resolveSlotClass(slotProps, 'content')}>{children}</Primitive.Content>
  </Primitive.Root>;
}
