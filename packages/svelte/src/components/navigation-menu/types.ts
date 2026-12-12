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
/** One-level disclosure groups and native links. */
export interface NavigationMenuProps extends ReadyRecipeOptions {
  slotProps?: ReadySlotProps<NavigationMenuSlot>
  label: string
  items: readonly NavigationMenuItem[]
  /** Click/keyboard disclosure by default; hover uses 300ms mouse intent. */
  triggerMode?: "click" | "hover"
  /** Controlled current link ID; null means no active link. */
  activeId?: string | null
  /** Opt into native link-click selection, initially using this link ID. */
  defaultActiveId?: string | null
  /** Fired for ordinary link selection; does not prevent native navigation. */
  onActiveChange?: (id: string) => void
  /** Active disclosure group ID, or null when the disclosure closes. */
  onValueChange?: (value: string | null) => void
}
