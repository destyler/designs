import { resolveSlotClass } from '../component-api'
import { Separator as Primitive } from '@destyler-kit/solid/separator';
import type { SeparatorProps } from '../Separator';

export function Separator(props: SeparatorProps) {
  return <Primitive.Root class={resolveSlotClass(props.slotProps, 'root', 'rd-component')} orientation={props.orientation ?? 'horizontal'} />;
}
