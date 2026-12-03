import type { ReadySlotProps, LabelSlot } from './component-api.js'
export interface LabelProps {
  slotProps?: ReadySlotProps<LabelSlot>
  /** ID of an existing labelable control. */
  for: string
}
