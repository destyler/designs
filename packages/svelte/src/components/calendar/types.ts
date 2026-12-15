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
  /** Render adjacent-month dates. Defaults to true; hidden dates cannot be selected. */
  showOutsideDays?: boolean
  /** Browse keeps the existing view-only arrows. Select uses month buttons plus Today,
   * and requests the first available date of the destination month. Defaults to browse. */
  navigationMode?: "browse" | "select"
  /** Allow selecting adjacent-month dates. Defaults to true in select mode, false in browse mode. */
  allowOutsideDays?: boolean
  /** Accessible and visible labels for selection-navigation mode. */
  previousMonthLabel?: string
  todayLabel?: string
  nextMonthLabel?: string
  onValueChange?: (value: string) => void
}
