import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  BreadcrumbsSlot,
} from "../../styled-system/recipe-contract"
import type { ReadyRootOptions } from "../../hooks/dom-ref"

export interface BreadcrumbsItem {
  label: string
  /** Required for ancestors; optional for the final/current page. */
  href?: string
}
export interface BreadcrumbsProps extends ReadyRootOptions, ReadyRecipeOptions {
  slotProps?: ReadySlotProps<BreadcrumbsSlot>
  /** Ordered from the outermost ancestor to the current page. */
  items: readonly BreadcrumbsItem[]
  label?: string
  separator?: string
}
