import type {
  ReadySlotProps,
  PopoverSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface PopoverProps extends ReadyRootOptions {
  slotProps?: ReadySlotProps<PopoverSlot>
  trigger: string
  title: string
  description?: string
  closeLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}
