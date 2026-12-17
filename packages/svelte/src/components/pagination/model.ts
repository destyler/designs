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

/** Follow a focused quick jump only after its requested page is committed.
 * Controlled consumers may accept after data loads, or leave focus in place. */
export function createJumpFocus() {
  let pending: {
    button: HTMLButtonElement
    from: number
    target: number
    root: Element
    cleanup: () => void
    frame?: number
  } | undefined

  function cancel() {
    const request = pending
    pending = undefined
    request?.cleanup()
    if (request?.frame !== undefined)
      request.button.ownerDocument.defaultView?.cancelAnimationFrame(request.frame)
  }

  function request(button: HTMLButtonElement, from: number, target: number) {
    cancel()
    const root = button.closest('[data-scope="pagination"][data-part="root"]')
    const doc = button.ownerDocument
    if (!root || doc.activeElement !== button) return
    const leave = (event: FocusEvent) => {
      if (event.target !== button) cancel()
    }
    const blur = () => queueMicrotask(() => {
      // Removing a focused node can fire blur. Only cancel a real departure.
      if (pending?.button === button && button.isConnected && doc.activeElement !== button)
        cancel()
    })
    doc.addEventListener("focusin", leave, true)
    button.addEventListener("blur", blur)
    doc.defaultView?.addEventListener("blur", cancel)
    pending = {
      button, from, target, root,
      cleanup() {
        doc.removeEventListener("focusin", leave, true)
        button.removeEventListener("blur", blur)
        doc.defaultView?.removeEventListener("blur", cancel)
      },
    }
  }

  function commit(page: number, disabled: boolean) {
    const request = pending
    if (!request) return
    const { button, from, target, root } = request
    if (disabled || !root.isConnected || (page !== from && page !== target)) {
      cancel()
      return
    }
    if (page === from) {
      if (!button.isConnected) cancel()
      return
    }
    const doc = button.ownerDocument
    const finish = () => {
      if (pending !== request) return
      const item = root.querySelector<HTMLButtonElement>(
        `[data-part="item"][data-index="${target}"][aria-current="page"]:not(:disabled)`,
      )
      const shouldFocus = root.isConnected && !button.isConnected && doc.activeElement === doc.body
      cancel()
      if (shouldFocus) item?.focus()
    }
    // Let the framework and its Kit provider finish the accepted render.
    // This frame is tied to the commit, not to when the user requested it.
    if (request.frame === undefined && doc.defaultView)
      request.frame = doc.defaultView.requestAnimationFrame(finish)
  }

  return { request, commit, cancel }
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
