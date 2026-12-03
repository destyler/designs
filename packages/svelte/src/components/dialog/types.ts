import type { ReadyRootProps } from "../../hooks/dom-ref.js"
import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  DialogSlot,
} from "../../styled-system/recipe-contract.js"

export interface DialogProps extends ReadyRecipeOptions {
  rootProps?: ReadyRootProps
  rootRef?: (element: HTMLDivElement | null) => void
  triggerRef?: (element: HTMLButtonElement | null) => void
  slotProps?: ReadySlotProps<DialogSlot>
  trigger: string
  title: string
  description?: string
  closeLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}
