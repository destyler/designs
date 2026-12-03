import { resolveSlotClass } from '../../styled-system/recipe-contract'
import type { ReactNode } from 'react';
import { Collapsible as Primitive } from '@destyler-kit/react';
import type { CollapsibleProps } from '../../../../shared/Collapsible';
import { validateAccessibleText } from '../../../../shared/accessible-text';

export function Collapsible({ trigger, open, defaultOpen, disabled, onOpenChange, children, slotProps }: CollapsibleProps & { children?: ReactNode }) {
  const text = validateAccessibleText(trigger, 'Collapsible', 'trigger');
  return <Primitive.Root className={resolveSlotClass(slotProps, 'root', 'rd-component')} open={open} defaultOpen={defaultOpen} disabled={disabled} onOpenChange={({ open: next }) => onOpenChange?.(next)}>
    <Primitive.Trigger className={resolveSlotClass(slotProps, 'trigger', 'rd-button')} disabled={disabled}>{text}</Primitive.Trigger>
    <Primitive.Content className={resolveSlotClass(slotProps, 'content')}>{children}</Primitive.Content>
  </Primitive.Root>;
}
