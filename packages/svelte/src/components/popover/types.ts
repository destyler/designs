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
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}
