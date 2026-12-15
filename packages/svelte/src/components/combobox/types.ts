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
  /** Open suggestions on input focus or a click on the focused input.
   * Defaults to false; only listed options can be selected.
   */
  openOnFocus?: boolean
  /** Keep the selected label focusable without permitting edits or selection. */
  readOnly?: boolean
  description?: string
  placeholder?: string
  emptyMessage?: string
  onValueChange?: (value: string) => void
}
