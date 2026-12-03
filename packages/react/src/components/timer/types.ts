import type {
  ReadySlotProps,
  ReadySize,
  TimerSlot,
} from "../../styled-system/recipe-contract"
import type { ReadyRootOptions } from "../../hooks/dom-ref"

export interface TimerProps extends ReadyRootOptions {
  /** Visual size of the component. */
  size?: ReadySize
  slotProps?: ReadySlotProps<TimerSlot>
  label: string
  startLabel?: string
  pauseLabel?: string
  resumeLabel?: string
  resetLabel?: string
}
