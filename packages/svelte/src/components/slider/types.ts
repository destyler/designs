import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  SliderSlot,
} from "../../styled-system/recipe-contract.js"

export type SliderProps = ReadyRecipeOptions & {
  orientation?: "horizontal" | "vertical"
  slotProps?: ReadySlotProps<SliderSlot>
  label: string
  min?: number
  max?: number
  step?: number
  /** Controlled position, with updates requested via the native framework event. */
  value?: number
  /** Initial position when uncontrolled. Defaults to min. */
  defaultValue?: number
  /** Optional native form submission name. */
  name?: string
  disabled?: boolean
  onValueChange?: (value: number) => void
}
