import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  PaginationSlot,
} from "../../styled-system/recipe-contract.js"

export type PaginationProps = ReadyRecipeOptions & {
  slotProps?: ReadySlotProps<PaginationSlot>
  /** Accessible name of this navigation landmark. */
  label: string
  /** Total number of items, not number of pages. */
  count: number
  /** Positive integer items per page. Defaults to 10. */
  pageSize?: number
  /** Controlled, one-based page. */
  page?: number
  /** Initial uncontrolled, one-based page. Defaults to 1. */
  defaultPage?: number
  /** Opt into Element Plus-style pager windows (odd 5–21), with interactive
   * ellipses jumping pagerCount - 2 pages. Omit to retain the compact static ellipses. */
  pagerCount?: number
  /** Disable all page-changing controls. */
  disabled?: boolean
  previousLabel?: string
  nextLabel?: string
  /** Called when the user requests a different page. */
  onPageChange?: (page: number) => void
}
