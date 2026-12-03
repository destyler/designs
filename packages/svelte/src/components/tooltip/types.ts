import type {
  ReadySlotProps,
  ReadySize,
  TooltipSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface TooltipProps extends ReadyRootOptions {
  /** Visual size of the component. */
  size?: ReadySize
  slotProps?: ReadySlotProps<TooltipSlot>
  /** Visible, accessible button name, distinct from the supplementary text. */
  trigger: string
  /** Supplementary plain text; interactive content belongs in Popover. */
  text: string
}
