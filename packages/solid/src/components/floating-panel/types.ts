import type {
  ReadySlotProps,
  ReadySize,
  FloatingPanelSlot,
} from "../../styled-system/recipe-contract"
import type { ReadyRootOptions } from "../../hooks/dom-ref"

export interface FloatingPanelProps extends ReadyRootOptions {
  /** Visual size of the component. */
  size?: ReadySize
  slotProps?: ReadySlotProps<FloatingPanelSlot>
  trigger: string
  title: string
  moveHint?: string
  closeLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}
