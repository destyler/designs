import type {
  ReadySlotProps,
  SplitterSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export type SplitterProps = ReadyRootOptions & {
  slotProps?: ReadySlotProps<SplitterSlot>
  /** Accessible name of the first pane, used to name the resize handle. */
  label: string
  /** Initial percentage occupied by the first pane; defaults to 50 within the allowed bounds. */
  defaultSize?: number
  /** Minimum and maximum first-pane percentages; set at mount. Default to 15 and 85. */
  minSize?: number
  maxSize?: number
  /** Arrow-key adjustment in percentage points; defaults to 1, or the span if it is smaller. */
  step?: number
  /** Direction in which the panes are arranged, not the direction of the handle bar. */
  orientation?: "horizontal" | "vertical"
  /** Disable pointer and keyboard resizing. */
  disabled?: boolean
  /** Reports the first pane’s new percentage after a keyboard or pointer resize. */
  onSizeChange?: (size: number) => void
}
