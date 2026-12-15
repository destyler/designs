import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  MenuSlot,
} from "../../styled-system/recipe-contract.js"

export interface MenuItem {
  /** Stable, unique action value within this menu. */
  value: string
  label: string
  disabled?: boolean
}
export interface MenuProps extends ReadyRecipeOptions {
  slotProps?: ReadySlotProps<MenuSlot>
  /** Visible name of the menu trigger and menu. */
  trigger: string
  items: readonly MenuItem[]
  /** Native click/keyboard by default; hover uses 150ms mouse intent delays. */
  triggerMode?: "click" | "hover"
  onSelect?: (value: string) => void
  onOpenChange?: (open: boolean) => void
}
