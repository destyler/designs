import type { ReadyRootProps } from "../../hooks/dom-ref.js"
import type { ReadySlotProps, SelectRecipeOptions, SelectSlot } from "../../styled-system/recipe-contract.js"
import type { Option } from "../../../../shared/select-options.js"
export type { Option } from "../../../../shared/select-options.js"

export interface SelectProps extends SelectRecipeOptions {
  rootProps?: ReadyRootProps
  rootRef?: (element: HTMLDivElement | null) => void
  triggerRef?: (element: HTMLButtonElement | null) => void
  slotProps?: ReadySlotProps<SelectSlot>
  label: string
  description?: string
  options: Option[]
  value?: string
  defaultValue?: string
  placeholder?: string
  emptyMessage?: string
  disabled?: boolean
  required?: boolean
  error?: string
  name?: string
  onValueChange?: (value: string) => void
}
