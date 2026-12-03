import type {
  ReadySlotProps,
  ReadySize,
  FieldSlot,
} from "../../styled-system/recipe-contract.js"

/** A single native text input, not a wrapper around another Ready control. */
export type FieldProps = {
  /** Visual control density. Does not change the native value. */
  size?: ReadySize
  slotProps?: ReadySlotProps<FieldSlot>
  label: string
  name?: string
  type?: "text" | "email" | "password" | "search" | "tel" | "url"
  placeholder?: string
  autoComplete?: string
  description?: string
  error?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}
