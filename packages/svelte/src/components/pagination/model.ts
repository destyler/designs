import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { PaginationProps } from "./types.js"

function integer(value: number, minimum: number, prop: string) {
  if (!Number.isSafeInteger(value) || value < minimum)
    throw new RangeError(
      `Ready Pagination: ${prop} must be a safe integer of at least ${minimum}.`,
    )
  return value
}

export type PagerEntry =
  | { type: "page"; value: number }
  | { type: "jump"; direction: "previous" | "next"; value: number }

/** Numeric window and quick-jump offset from Element Plus 2.14.9 pager.vue.
 * The opt-in keeps Kit's existing compact page range for other consumers. */
export function paginationEntries(
  page: number,
  total: number,
  pagerCount: number,
): PagerEntry[] {
  const half = (pagerCount - 1) / 2
  const previous = total > pagerCount && page > pagerCount - half
  const next = total > pagerCount && page < total - half
  const offset = pagerCount - 2
  const entries: PagerEntry[] = [{ type: "page", value: 1 }]
  if (previous)
    entries.push({
      type: "jump",
      direction: "previous",
      value: Math.max(1, page - offset),
    })
  let start = 2
  let end = total - 1
  if (previous && !next) start = total - offset
  else if (!previous && next) end = pagerCount - 1
  else if (previous && next) {
    start = page - (half - 1)
    end = page + (half - 1)
  }
  for (let value = start; value <= end; value++)
    entries.push({ type: "page", value })
  if (next)
    entries.push({
      type: "jump",
      direction: "next",
      value: Math.min(total, page + offset),
    })
  if (total > 1) entries.push({ type: "page", value: total })
  return entries
}

export function jumpLabel(
  direction: "previous" | "next",
  target: number,
  page: number,
) {
  return `Jump ${Math.abs(target - page)} pages ${direction === "previous" ? "back" : "forward"} to page ${target}`
}

/** If the focused jump disappears at an endpoint, move focus to the new
 * current page. A controlled veto keeps the original button and its focus. */
export function preserveJumpFocus(button: HTMLButtonElement) {
  const root = button.closest('[data-scope="pagination"][data-part="root"]')
  const doc = button.ownerDocument
  if (!root || doc.activeElement !== button) return
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (
        button.isConnected ||
        !root.isConnected ||
        doc.activeElement !== doc.body
      )
        return
      root
        .querySelector<HTMLButtonElement>(
          '[aria-current="page"]:not(:disabled)',
        )
        ?.focus()
    }),
  )
}

export function paginationState(props: PaginationProps, local: number) {
  const count = integer(props.count, 0, "count")
  const pageSize = integer(props.pageSize ?? 10, 1, "pageSize")
  const page = integer(
    props.page ?? local,
    1,
    props.page === undefined ? "defaultPage" : "page",
  )
  const pagerCount = props.pagerCount
  if (
    pagerCount !== undefined &&
    (!Number.isInteger(pagerCount) ||
      pagerCount < 5 ||
      pagerCount > 21 ||
      pagerCount % 2 !== 1)
  )
    throw new RangeError(
      "Ready Pagination: pagerCount must be an odd integer from 5 to 21.",
    )
  const totalPages = Math.max(1, Math.ceil(count / pageSize))
  const resolvedPage = Math.min(page, totalPages)
  const disabled = props.disabled === true
  const rootLabel = props.label
  const prevTriggerLabel = props.previousLabel ?? "Previous"
  const nextTriggerLabel = props.nextLabel ?? "Next"
  validateAccessibleText(rootLabel, "Pagination", "label")
  validateAccessibleText(prevTriggerLabel, "Pagination", "previousLabel")
  validateAccessibleText(nextTriggerLabel, "Pagination", "nextLabel")
  return {
    count,
    pageSize,
    page: resolvedPage,
    totalPages,
    disabled,
    prevDisabled: disabled || resolvedPage <= 1,
    nextDisabled: disabled || resolvedPage >= totalPages,
    entries:
      pagerCount === undefined
        ? undefined
        : paginationEntries(resolvedPage, totalPages, pagerCount),
    translations: { rootLabel, prevTriggerLabel, nextTriggerLabel },
  }
}
