import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { Separator as Primitive } from '@destyler-kit/solid/separator';
import type { SeparatorProps } from '../../../../shared/Separator';

export function Separator(props: SeparatorProps) {
  return <Primitive.Root class={resolveSlotClass(props.slotProps, 'root', 'rd-component')} orientation={props.orientation ?? 'horizontal'} />;
}
