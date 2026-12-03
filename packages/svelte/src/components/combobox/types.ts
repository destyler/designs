import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  ComboboxSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface ComboboxOption {
  /** Unique nonempty option key. Empty string represents no selection. */
  value: string
  label: string
  disabled?: boolean
}
export interface ComboboxProps extends ReadyRootOptions, ReadyRecipeOptions {
  slotProps?: ReadySlotProps<ComboboxSlot>
  label: string
  options: readonly ComboboxOption[]
  value?: string
  defaultValue?: string
  disabled?: boolean
  description?: string
  placeholder?: string
  emptyMessage?: string
  onValueChange?: (value: string) => void
}
