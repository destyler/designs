import type { ReadyRootProps } from "../../hooks/dom-ref.js"
import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  SwitchSlot,
} from "../../styled-system/recipe-contract.js"

export interface SwitchProps extends ReadyRecipeOptions {
  rootProps?: ReadyRootProps
  rootRef?: (element: HTMLDivElement | null) => void
  inputRef?: (element: HTMLInputElement | null) => void
  slotProps?: ReadySlotProps<SwitchSlot>
  label: string
  description?: string
  error?: string
  checked?: boolean
  defaultChecked?: boolean
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  onCheckedChange?: (checked: boolean) => void
}
