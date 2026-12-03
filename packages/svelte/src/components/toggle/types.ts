import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  ToggleSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

/** A button with a stable visible label and an on/off pressed state. */
export interface ToggleProps extends ReadyRootOptions, ReadyRecipeOptions {
  variant?: "outline" | "solid"
  slotProps?: ReadySlotProps<ToggleSlot>
  label: string
  /** Parent-owned pressed state; omit for an uncontrolled toggle. */
  pressed?: boolean
  /** Initial pressed state of an uncontrolled toggle. */
  defaultPressed?: boolean
  disabled?: boolean
  onPressedChange?: (pressed: boolean) => void
}
