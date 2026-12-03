import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  StepsSlot,
} from "../../styled-system/recipe-contract.js"

export interface StepsItem {
  /** Unique stable identifier; the current step is a zero-based position in the list. */
  id: string
  label: string
  description?: string
}
export interface StepsProps extends ReadyRecipeOptions {
  slotProps?: ReadySlotProps<StepsSlot>
  label: string
  items: readonly StepsItem[]
  /** The current index; items.length represents completion. */
  step?: number
  defaultStep?: number
  previousLabel?: string
  nextLabel?: string
  finishLabel?: string
  completedLabel?: string
  onStepChange?: (step: number) => void
}
