import type {
  ReadyRootProps,
  ReadySlotProps,
  ReadyRecipeOptions,
  DialogSlot,
} from "../../../../shared/component-api.js"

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
