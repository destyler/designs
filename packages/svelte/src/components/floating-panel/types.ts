import type {
  ReadySlotProps,
  FloatingPanelSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface FloatingPanelProps extends ReadyRootOptions {
  slotProps?: ReadySlotProps<FloatingPanelSlot>
  trigger: string
  title: string
  moveHint?: string
  closeLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}
