import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  TreeSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface TreeNode {
  /** Stable, globally unique identifier without whitespace. */
  value: string
  label: string
  disabled?: boolean
  children?: readonly TreeNode[]
}
export interface TreeProps extends ReadyRootOptions, ReadyRecipeOptions {
  slotProps?: ReadySlotProps<TreeSlot>
  label: string
  /** Static-shaped tree of at most 250 nodes and eight levels. */
  items: readonly TreeNode[]
  /** Expand/collapse when clicking a branch row, in addition to selecting it.
   * Defaults to false (arrow-only expansion); true matches Element Plus row-click policy. */
  expandOnClickNode?: boolean
  expandedValue?: readonly string[]
  defaultExpandedValue?: readonly string[]
  /** Ready Tree supports single selection: provide zero or one value. */
  selectedValue?: readonly string[]
  defaultSelectedValue?: readonly string[]
  onExpandedChange?: (value: string[]) => void
  onSelectionChange?: (value: string[]) => void
}
