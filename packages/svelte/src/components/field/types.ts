import type {
  ReadySlotProps,
  FieldSlot,
} from "../../styled-system/recipe-contract.js"

/** A single native text input, not a wrapper around another Ready control. */
export type FieldProps = {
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
