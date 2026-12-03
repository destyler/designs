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
  title: string
  description?: string
  closeLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}
