import { resolveSlotClass } from '../../styled-system/recipe-contract'
import type { ReactNode } from 'react'
import { Label as Primitive } from '@destyler-kit/react'
import type { LabelProps } from '../../../../shared/Label'

export function Label({ htmlFor, children, slotProps }: Pick<LabelProps,'slotProps'> & { htmlFor: LabelProps['for']; children?: ReactNode }) {
  return <Primitive.Root className={resolveSlotClass(slotProps,'root','rd-component')} htmlFor={htmlFor}>{children}</Primitive.Root>
}
