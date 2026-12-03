import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { Separator as Primitive } from '@destyler-kit/react';
import type { SeparatorProps } from '../../../../shared/Separator';

export function Separator({ orientation = 'horizontal', slotProps }: SeparatorProps) {
  return <Primitive.Root className={resolveSlotClass(slotProps, 'root', 'rd-component')} orientation={orientation} />;
}
