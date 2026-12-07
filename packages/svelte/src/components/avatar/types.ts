import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  AvatarSlot,
} from "../../styled-system/recipe-contract.js"

export type AvatarProps = ReadyRecipeOptions & {
  slotProps?: ReadySlotProps<AvatarSlot>
  /** The accessible label of the avatar; pass "" when decorative. */
  alt: string
  src?: string
  /** Optional visible fallback; an empty or whitespace-only fallback uses initials. */
  fallback?: string
  /** Optional visible status dot. A non-empty label is appended to the accessible name. */
  dot?: string
}
