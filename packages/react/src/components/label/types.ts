import type {
  ReadySlotProps,
  LabelSlot,
} from "../../styled-system/recipe-contract"

export interface LabelProps {
  slotProps?: ReadySlotProps<LabelSlot>
  /** ID of an existing labelable control. */
  for: string
}
