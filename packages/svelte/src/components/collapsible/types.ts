import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  CollapsibleSlot,
} from "../../styled-system/recipe-contract.js"

export type CollapsibleProps = ReadyRecipeOptions & {
  slotProps?: ReadySlotProps<CollapsibleSlot>
  trigger: string
  open?: boolean
  defaultOpen?: boolean
  disabled?: boolean
  onOpenChange?: (open: boolean) => void
}
