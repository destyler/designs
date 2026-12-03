import type { ReadySlotProps, LabelSlot } from '../system/src/recipe-contract.js'
export interface LabelProps {
  slotProps?: ReadySlotProps<LabelSlot>
  /** ID of an existing labelable control. */
  for: string
}
