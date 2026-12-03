import type {
  ReadySlotProps,
  MenuSlot,
} from "../../styled-system/recipe-contract.js"

export interface MenuItem {
  /** Stable, unique action value within this menu. */
  value: string
  label: string
  disabled?: boolean
}
export interface MenuProps {
  slotProps?: ReadySlotProps<MenuSlot>
  /** Visible name of the menu trigger and menu. */
  trigger: string
  items: readonly MenuItem[]
  onSelect?: (value: string) => void
  onOpenChange?: (open: boolean) => void
}
