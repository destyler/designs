import type {
  ReadySlotProps,
  CollapsibleSlot,
} from "../../styled-system/recipe-contract"

export type CollapsibleProps = {
  slotProps?: ReadySlotProps<CollapsibleSlot>
  trigger: string
  open?: boolean
  defaultOpen?: boolean
  disabled?: boolean
  onOpenChange?: (open: boolean) => void
}
