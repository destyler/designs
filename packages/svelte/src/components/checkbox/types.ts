import type { ReadyRootProps } from "../../hooks/dom-ref.js"
import type {
  ReadySlotProps,
  CheckboxRecipeOptions,
  CheckboxSlot,
} from "../../styled-system/recipe-contract.js"

export interface CheckboxProps extends CheckboxRecipeOptions {
  rootProps?: ReadyRootProps
  rootRef?: (element: HTMLDivElement | null) => void
  inputRef?: (element: HTMLInputElement | null) => void
  slotProps?: ReadySlotProps<CheckboxSlot>
  label: string
  description?: string
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  required?: boolean
  error?: string
  name?: string
  onCheckedChange?: (checked: boolean) => void
}
