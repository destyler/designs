import type {
  ReadySlotProps,
  TimerSlot,
} from "../../styled-system/recipe-contract"
import type { ReadyRootOptions } from "../../hooks/dom-ref"

export interface TimerProps extends ReadyRootOptions {
  slotProps?: ReadySlotProps<TimerSlot>
  label: string
  startLabel?: string
  pauseLabel?: string
  resumeLabel?: string
  resetLabel?: string
}
