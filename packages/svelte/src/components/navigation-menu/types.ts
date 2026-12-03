import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  NavigationMenuSlot,
} from "../../styled-system/recipe-contract.js"

export interface NavigationMenuLink {
  id: string
  label: string
  href: string
  current?: boolean
}
export interface NavigationMenuGroup {
  id: string
  label: string
  links: readonly NavigationMenuLink[]
  disabled?: boolean
}
export type NavigationMenuItem = NavigationMenuLink | NavigationMenuGroup
/** One-level disclosure groups and native links; selection uses click or keyboard, not hover. */
export interface NavigationMenuProps extends ReadyRecipeOptions {
  slotProps?: ReadySlotProps<NavigationMenuSlot>
  label: string
  items: readonly NavigationMenuItem[]
  /** Active group ID, or null when the disclosure closes. */
  onValueChange?: (value: string | null) => void
}
