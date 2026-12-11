import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  AvatarGroupSlot,
} from "../../styled-system/recipe-contract.js"

export interface AvatarGroupItem {
  /** Stable identifier, unique within the group. */
  id: string
  /** Accessible person's name. */
  alt: string
  src?: string
  fallback?: string
  dot?: string
}

export interface AvatarGroupProps extends ReadyRecipeOptions {
  label?: string
  items: readonly AvatarGroupItem[]
  /** Maximum visible people; omitted renders all items. */
  max?: number
  /** Reveal collapsed people on hover, keyboard focus or touch. Defaults to false. */
  showOverflowTooltip?: boolean
  slotProps?: ReadySlotProps<AvatarGroupSlot>
}
