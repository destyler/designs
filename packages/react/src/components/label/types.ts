import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  LabelSlot,
} from "../../styled-system/recipe-contract"

export interface LabelProps extends ReadyRecipeOptions {
  slotProps?: ReadySlotProps<LabelSlot>
  /** ID of an existing labelable control. */
  for: string
}
