import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { CalendarProps } from "./types.js"

type CalendarConstraints = Pick<
  CalendarProps,
  "label" | "min" | "max" | "disabledDates"
>

export function calendarDate<T extends { toString(): string }>(
  parse: (date: string) => T,
  value: string,
) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000-")) {
    throw new Error(
      "Ready Calendar: dates must use YYYY-MM-DD (years 0001–9999).",
    )
  }
  const date = parse(value)
  if (date.toString() !== value)
    throw new Error("Ready Calendar: invalid Gregorian date.")
  return date
}

export function calendarConstraints<T extends { toString(): string }>(
  parse: (date: string) => T,
  props: CalendarConstraints,
) {
  const label = validateAccessibleText(props.label, "Calendar", "label")
  const min =
    props.min === undefined ? undefined : calendarDate(parse, props.min)
  const max =
    props.max === undefined ? undefined : calendarDate(parse, props.max)
  if (props.min && props.max && props.min > props.max)
    throw new Error("Ready Calendar: min must not be after max.")
  const disabledDates = new Set(
    props.disabledDates?.map((date) => calendarDate(parse, date).toString()),
  )
  const blocks = (date: string) =>
    disabledDates.has(date) ||
    !!(props.min && date < props.min) ||
    !!(props.max && date > props.max)
  return { label, min, max, disabledDates, blocks }
}

type CalendarNavigationProps = Pick<
  CalendarProps,
  | "navigationMode"
  | "showOutsideDays"
  | "allowOutsideDays"
  | "previousMonthLabel"
  | "todayLabel"
  | "nextMonthLabel"
>

export function calendarNavigation(props: CalendarNavigationProps) {
  const mode = props.navigationMode ?? "browse"
  if (mode !== "browse" && mode !== "select")
    throw new Error("Ready Calendar: navigationMode must be browse or select.")
  return {
    selectMode: mode === "select",
    allowOutsideDays:
      props.showOutsideDays !== false &&
      (props.allowOutsideDays ?? mode === "select"),
    previousLabel: validateAccessibleText(
      props.previousMonthLabel ?? "Previous Month",
      "Calendar",
      "previousMonthLabel",
    ),
    todayLabel: validateAccessibleText(
      props.todayLabel ?? "Today",
      "Calendar",
      "todayLabel",
    ),
    nextLabel: validateAccessibleText(
      props.nextMonthLabel ?? "Next Month",
      "Calendar",
      "nextMonthLabel",
    ),
  }
}

/** The upstream month controller selects day 1. Ready also honors its date constraints. */
export function calendarMonthTarget(
  visibleStart: string,
  offset: -1 | 1,
  blocks: (date: string) => boolean,
) {
  const year = Number(visibleStart.slice(0, 4))
  const month = Number(visibleStart.slice(5, 7))
  const index = (year - 1) * 12 + month - 1 + offset
  if (index < 0 || index >= 9999 * 12) return undefined
  const nextYear = Math.floor(index / 12) + 1
  const nextMonth = (index % 12) + 1
  const leap =
    nextYear % 4 === 0 && (nextYear % 100 !== 0 || nextYear % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][
    nextMonth - 1
  ]
  const prefix =
    String(nextYear).padStart(4, "0") +
    "-" +
    String(nextMonth).padStart(2, "0") +
    "-"
  for (let day = 1; day <= days; day++) {
    const iso = prefix + String(day).padStart(2, "0")
    if (!blocks(iso)) return iso
  }
  return undefined
}

export const calendarToday = () => new Date().toISOString().slice(0, 10)

export function requestCalendarSelection<T extends { toString(): string }>(
  parse: (date: string) => T,
  date: string | undefined,
  blocks: (date: string) => boolean,
  controlledValue: string | null | undefined,
  onRequest: (date: string) => void,
  setValue: (dates: T[]) => void,
) {
  if (!date || blocks(date)) return
  if (controlledValue !== undefined) {
    if (controlledValue !== date) onRequest(date)
  } else setValue([calendarDate(parse, date)])
}

// The locked grid handles Enter using its focused date, but not a cell’s
// explicit disabled flag. Block that activation at capture before the table.
const triggerSelector =
  'button[data-scope="calendar"][data-part="table-cell-trigger"]'

export function handleCalendarGridKey(
  event: Pick<
    KeyboardEvent,
    "key" | "target" | "currentTarget" | "preventDefault" | "stopPropagation"
  >,
  focusBlocked: boolean,
  request?: (date: string) => void,
) {
  if (!(event.target instanceof Element)) return
  const cell = event.target.closest<HTMLButtonElement>(triggerSelector)
  if (!cell) return
  if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar")
    return
  const blocked = focusBlocked || cell.getAttribute("aria-disabled") === "true"
  if (blocked || request) {
    event.preventDefault()
    event.stopPropagation()
    const date = cell.getAttribute("data-value")
    if (!blocked && date) request?.(date)
  }
}

/** A controlled selection request must not move the primitive's month before acceptance. */
export function handleCalendarGridClick(
  event: Pick<MouseEvent, "target" | "preventDefault" | "stopPropagation">,
  request?: (date: string) => void,
) {
  if (!request || !(event.target instanceof Element)) return
  const cell = event.target.closest<HTMLButtonElement>(triggerSelector)
  if (!cell) return
  event.preventDefault()
  event.stopPropagation()
  const date = cell.getAttribute("data-value")
  if (date && cell.getAttribute("aria-disabled") !== "true") request(date)
}
