import { resolveSlotClass } from '../../../../shared/component-api'
import { Separator as Primitive } from '@destyler-kit/solid/separator';
import type { SeparatorProps } from '../../../../shared/Separator';

export function Separator(props: SeparatorProps) {
  return <Primitive.Root class={resolveSlotClass(props.slotProps, 'root', 'rd-component')} orientation={props.orientation ?? 'horizontal'} />;
}
