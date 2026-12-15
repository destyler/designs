import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  NumberInputSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export type NumberInputProps = ReadyRootOptions &
  ReadyRecipeOptions & {
    slotProps?: ReadySlotProps<NumberInputSlot>
    label: string
    description?: string
    error?: string
    name?: string
    form?: string
    /** Decimal text; an empty string means no entered value. */
    value?: string
    defaultValue?: string
    min?: number
    max?: number
    step?: number
    /** Repeat the step while the pointer is held (default true). */
    spinOnPress?: boolean
    /** Delay before the repeating interval starts, in milliseconds (default 300). */
    spinDelay?: number
    /** Milliseconds between repeats (default 50). */
    spinInterval?: number
    /** Stop repeating when the pointer leaves the trigger (default true). */
    stopSpinOnPointerLeave?: boolean
    disabled?: boolean
    required?: boolean
    readOnly?: boolean
    onValueChange?: (value: string) => void
  }
