import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  RadioGroupSlot,
} from "../../styled-system/recipe-contract.js"

export interface RadioGroupItem {
  /** Stable, unique, nonempty value without whitespace. */
  value: string
  label: string
  disabled?: boolean
}
export interface RadioGroupProps extends ReadyRecipeOptions {
  slotProps?: ReadySlotProps<RadioGroupSlot>
  label: string
  items: readonly RadioGroupItem[]
  /** Controlled selection. Use null for no selection. */
  value?: string | null
  /** Initial selection (and reset baseline) when uncontrolled. */
  defaultValue?: string | null
  /** Native radio name. If omitted, Destyler generates an isolated group name. */
  name?: string
  disabled?: boolean
  required?: boolean
  orientation?: "horizontal" | "vertical"
  onValueChange?: (value: string) => void
}
