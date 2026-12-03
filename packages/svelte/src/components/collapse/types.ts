import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  CollapseSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface CollapseItem {
  /** Stable, unique, nonempty value without whitespace. */
  value: string
  label: string
  disabled?: boolean
  content?: string
}
export interface CollapseProps extends ReadyRootOptions, ReadyRecipeOptions {
  slotProps?: ReadySlotProps<CollapseSlot>
  items: readonly CollapseItem[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  multiple?: boolean
  /** Allow closing the current item in single-open mode. */
  collapsible?: boolean
  disabled?: boolean
  orientation?: "vertical" | "horizontal"
  headingLevel?: 2 | 3 | 4 | 5 | 6
  onValueChange?: (value: string[]) => void
}
