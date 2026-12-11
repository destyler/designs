import type {
  ReadySlotProps,
  ReadySize,
  PopoverSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface PopoverProps extends ReadyRootOptions {
  /** Visual size of the component. */
  size?: ReadySize
  slotProps?: ReadySlotProps<PopoverSlot>
  trigger: string
  /** Optional visual heading; the trigger names the dialog when omitted. */
  title?: string
  description?: string
  closeLabel?: string
  /** Show the explicit close button. Defaults to true; Escape and outside dismissal still work when false. */
  showClose?: boolean
  /** Preferred placement; collision handling may flip it. Defaults to bottom. */
  placement?:
    | "top"
    | "top-start"
    | "top-end"
    | "bottom"
    | "bottom-start"
    | "bottom-end"
    | "left"
    | "left-start"
    | "left-end"
    | "right"
    | "right-start"
    | "right-end"
  /** Custom panel width in CSS pixels, constrained to available viewport space. */
  width?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}
