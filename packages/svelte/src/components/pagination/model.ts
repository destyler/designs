import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { PaginationProps } from "./types.js"

function integer(value: number, minimum: number, prop: string) {
  if (!Number.isSafeInteger(value) || value < minimum)
    throw new RangeError(
      `Ready Pagination: ${prop} must be a safe integer of at least ${minimum}.`,
    )
  return value
}

export function paginationState(props: PaginationProps, local: number) {
  const count = integer(props.count, 0, "count")
  const pageSize = integer(props.pageSize ?? 10, 1, "pageSize")
  const page = integer(
    props.page ?? local,
    1,
    props.page === undefined ? "defaultPage" : "page",
  )
  const rootLabel = props.label
  const prevTriggerLabel = props.previousLabel ?? "Previous"
  const nextTriggerLabel = props.nextLabel ?? "Next"
  validateAccessibleText(rootLabel, "Pagination", "label")
  validateAccessibleText(prevTriggerLabel, "Pagination", "previousLabel")
  validateAccessibleText(nextTriggerLabel, "Pagination", "nextLabel")
  return {
    count,
    pageSize,
    page: Math.min(page, Math.max(1, Math.ceil(count / pageSize))),
    translations: { rootLabel, prevTriggerLabel, nextTriggerLabel },
  }
}
