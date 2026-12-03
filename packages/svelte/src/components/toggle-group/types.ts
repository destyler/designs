import type {
  ReadySlotProps,
  ReadySize,
  ToggleGroupSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface ToggleGroupItem {
  /** Stable, unique, nonempty identifier without whitespace. */
  value: string
  label: string
  disabled?: boolean
}
export interface ToggleGroupProps extends ReadyRootOptions {
  /** Visual control density. Does not change the native value. */
  size?: ReadySize
  slotProps?: ReadySlotProps<ToggleGroupSlot>
  label: string
  items: readonly ToggleGroupItem[]
  /** Independently pressed items, owned by the parent when provided. */
  value?: readonly string[]
  /** Initial independently pressed items for an uncontrolled group. */
  defaultValue?: readonly string[]
  disabled?: boolean
  orientation?: "horizontal" | "vertical"
  loopFocus?: boolean
  onValueChange?: (value: string[]) => void
}
