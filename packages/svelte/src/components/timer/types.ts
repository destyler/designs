import type {
  ReadySlotProps,
  TimerSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface TimerProps extends ReadyRootOptions {
  slotProps?: ReadySlotProps<TimerSlot>
  label: string
  startLabel?: string
  pauseLabel?: string
  resumeLabel?: string
  resetLabel?: string
}
