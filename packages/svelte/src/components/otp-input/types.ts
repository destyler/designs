import type {
  ReadySlotProps,
  ReadySize,
  OTPInputSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

/** Numeric OTP with positional digit values. Keep length stable during entry. */
export interface OTPInputProps extends ReadyRootOptions {
  /** Visual control density. Does not change the native value. */
  size?: ReadySize
  slotProps?: ReadySlotProps<OTPInputSlot>
  label: string
  length?: number
  name?: string
  value?: readonly string[]
  defaultValue?: readonly string[]
  required?: boolean
  disabled?: boolean
  /** Visual masking only: accepted digits are still available to page scripts and the form. */
  mask?: boolean
  /** Fill an earlier empty cell before writing a later cell. Defaults to positional editing. */
  entryMode?: "positional" | "first-empty"
  onValueChange?: (digits: string[]) => void
}
