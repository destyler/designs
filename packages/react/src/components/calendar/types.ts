import type {
  ReadySlotProps,
  CalendarSlot,
} from "../../styled-system/recipe-contract"
import type { ReadyRootOptions } from "../../hooks/dom-ref"

export interface CalendarProps extends ReadyRootOptions {
  slotProps?: ReadySlotProps<CalendarSlot>
  label: string
  value?: string | null
  defaultValue?: string | null
  min?: string
  max?: string
  disabledDates?: readonly string[]
  locale?: string
  onValueChange?: (value: string) => void
}
