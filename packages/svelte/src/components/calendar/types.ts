import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  CalendarSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface CalendarProps extends ReadyRootOptions, ReadyRecipeOptions {
  slotProps?: ReadySlotProps<CalendarSlot>
  label: string
  value?: string | null
  defaultValue?: string | null
  min?: string
  max?: string
  disabledDates?: readonly string[]
  locale?: string
  /** Render adjacent-month dates as muted, non-selectable context. Defaults to true. */
  showOutsideDays?: boolean
  onValueChange?: (value: string) => void
}
