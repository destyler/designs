import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  FieldsetSlot,
} from "../../styled-system/recipe-contract.js"

export type FieldsetProps = ReadyRecipeOptions & {
  slotProps?: ReadySlotProps<FieldsetSlot>
  /** Visible legend and accessible group name. */
  legend: string
  description?: string
  disabled?: boolean
}
