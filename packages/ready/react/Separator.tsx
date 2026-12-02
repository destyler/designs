import { resolveSlotClass } from '../component-api'
import { Separator as Primitive } from '@destyler-kit/react';
import type { SeparatorProps } from '../Separator';

export function Separator({ orientation = 'horizontal', slotProps }: SeparatorProps) {
  return <Primitive.Root className={resolveSlotClass(slotProps, 'root', 'rd-component')} orientation={orientation} />;
}
