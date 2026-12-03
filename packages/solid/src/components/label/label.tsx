import { resolveSlotClass } from '../../styled-system/recipe-contract'
import type { JSX } from 'solid-js'
import { Label as Primitive } from '@destyler-kit/solid/label'
import type { LabelProps } from '../../../../shared/Label'

export function Label(props: LabelProps & { children?: JSX.Element }) {
  return <Primitive.Root class={resolveSlotClass(props.slotProps,'root','rd-component')} for={props.for}>{props.children}</Primitive.Root>
}
