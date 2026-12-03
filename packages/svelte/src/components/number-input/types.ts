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
    disabled?: boolean
    required?: boolean
    readOnly?: boolean
    onValueChange?: (value: string) => void
  }
