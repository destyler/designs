import { useEffect, useMemo, useRef } from "react"
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import { Calendar as Primitive, parseDate } from "@destyler-kit/react"
import {
  calendarConstraints,
  calendarDate,
  calendarMonthTarget,
  calendarNavigation,
  calendarToday,
  handleCalendarGridClick,
  handleCalendarGridKey,
  requestCalendarSelection,
} from "./model"
import type { CalendarProps } from "./types"

export type { CalendarProps } from "./types"

const parseIsoDate = (iso: string) => parseDate(iso)

export function Calendar(props: CalendarProps) {
  const {
    value,
    defaultValue,
    locale = "en-US",
    showOutsideDays = true,
    onValueChange,
    slotProps,
    rootProps,
    rootRef,
  } = props
  const config = calendarConstraints(parseIsoDate, props)
  const navigation = calendarNavigation(props)
  const selected = useMemo(
    () =>
      value === undefined
        ? undefined
        : value === null
          ? []
          : [calendarDate(parseIsoDate, value)],
    [value],
  )
  const focusedValue = navigation.selectMode ? selected?.[0] : undefined
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(rootProps, "rd-component rd-calendar")
  useEffect(() => attachRootRef(rootRef, wrapper.current), [rootRef])
  return (
    <div
      ref={wrapper}
      className={readyRoot.className}
      {...readyRoot.attributes}
      {...resolveRecipeApi("calendar", props)}
    >
      <Primitive.Root
        className={resolveSlotClass(slotProps, "root")}
        inline
        selectionMode="single"
        allowOutsideDays={navigation.allowOutsideDays}
        locale={locale}
        timeZone="UTC"
        min={config.min}
        max={config.max}
        value={selected}
        {...(focusedValue ? { focusedValue } : {})}
        defaultValue={
          value === undefined && defaultValue != null
            ? [calendarDate(parseIsoDate, defaultValue)]
            : undefined
        }
        onValueChange={({ value: dates }) => {
          const next = dates[0]?.toString()
          if (next && !config.blocks(next)) onValueChange?.(next)
        }}
      >
        <Primitive.Context>
          {(calendar) => {
            const previous = calendarMonthTarget(
              calendar.visibleRange.start.toString(),
              -1,
              config.blocks,
            )
            const next = calendarMonthTarget(
              calendar.visibleRange.start.toString(),
              1,
              config.blocks,
            )
            const today = calendarToday()
            const request = (date: string | undefined) =>
              requestCalendarSelection(
                parseIsoDate,
                date,
                config.blocks,
                value,
                onValueChange ?? (() => {}),
                (dates) =>
                  calendar.setValue(
                    dates as Parameters<typeof calendar.setValue>[0],
                  ),
              )
            const controlledRequest =
              navigation.selectMode && value !== undefined ? request : undefined
            return (
              <Primitive.View
                className={resolveSlotClass(slotProps, "view")}
                view="day"
              >
                <div
                  className={resolveSlotClass(
                    slotProps,
                    "header",
                    "rd-calendar-header",
                  )}
                  data-rd-navigation={
                    navigation.selectMode ? "select" : undefined
                  }
                >
                  {navigation.selectMode ? (
                    <>
                      <span
                        className={resolveSlotClass(
                          slotProps,
                          "month",
                          "rd-calendar-month",
                        )}
                        aria-live="polite"
                      >
                        {calendar.visibleRangeText.start}
                      </span>
                      <div
                        className={resolveSlotClass(
                          slotProps,
                          "controller",
                          "rd-calendar-controller",
                        )}
                      >
                        <button
                          type="button"
                          data-scope="calendar"
                          data-part="prev-trigger"
                          className={resolveSlotClass(slotProps, "prevTrigger")}
                          disabled={!previous}
                          onClick={() => request(previous)}
                        >
                          {navigation.previousLabel}
                        </button>
                        <button
                          type="button"
                          className={resolveSlotClass(
                            slotProps,
                            "todayTrigger",
                            "rd-calendar-today",
                          )}
                          disabled={config.blocks(today)}
                          onClick={() => request(today)}
                        >
                          {navigation.todayLabel}
                        </button>
                        <button
                          type="button"
                          data-scope="calendar"
                          data-part="next-trigger"
                          className={resolveSlotClass(slotProps, "nextTrigger")}
                          disabled={!next}
                          onClick={() => request(next)}
                        >
                          {navigation.nextLabel}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <Primitive.PrevTrigger
                        className={resolveSlotClass(slotProps, "prevTrigger")}
                        type="button"
                      >
                        ‹
                      </Primitive.PrevTrigger>
                      <span
                        className={resolveSlotClass(
                          slotProps,
                          "month",
                          "rd-calendar-month",
                        )}
                        aria-live="polite"
                      >
                        {calendar.visibleRangeText.start}
                      </span>
                      <Primitive.NextTrigger
                        className={resolveSlotClass(slotProps, "nextTrigger")}
                        type="button"
                      >
                        ›
                      </Primitive.NextTrigger>
                    </>
                  )}
                </div>
                <div
                  onClickCapture={(event) =>
                    handleCalendarGridClick(event, controlledRequest)
                  }
                  onKeyDownCapture={(event) =>
                    handleCalendarGridKey(
                      event,
                      config.blocks(calendar.focusedValue.toString()),
                      controlledRequest,
                    )
                  }
                >
                  <Primitive.Table
                    className={resolveSlotClass(slotProps, "table")}
                    aria-label={config.label}
                  >
                    <Primitive.TableHead
                      className={resolveSlotClass(slotProps, "tableHead")}
                    >
                      <Primitive.TableRow
                        className={resolveSlotClass(slotProps, "tableRow")}
                      >
                        {calendar.weekDays.map((day, i) => (
                          <Primitive.TableHeader
                            className={resolveSlotClass(
                              slotProps,
                              "tableHeader",
                            )}
                            key={i}
                            title={day.long}
                          >
                            {navigation.selectMode
                              ? day.short
                              : Array.from(day.short).slice(0, 2).join("")}
                          </Primitive.TableHeader>
                        ))}
                      </Primitive.TableRow>
                    </Primitive.TableHead>
                    <Primitive.TableBody
                      className={resolveSlotClass(slotProps, "tableBody")}
                    >
                      {calendar.weeks.map((week, i) => (
                        <Primitive.TableRow
                          className={resolveSlotClass(slotProps, "tableRow")}
                          key={i}
                        >
                          {week.map((day) => {
                            const iso = day.toString()
                            const outside =
                              day.compare(calendar.visibleRange.start) < 0 ||
                              day.compare(calendar.visibleRange.end) > 0
                            return (
                              <Primitive.TableCell
                                className={resolveSlotClass(
                                  slotProps,
                                  "tableCell",
                                )}
                                key={iso}
                                value={day}
                                disabled={config.disabledDates.has(iso)}
                              >
                                <Primitive.TableCellTrigger
                                  className={resolveSlotClass(
                                    slotProps,
                                    "tableCellTrigger",
                                  )}
                                  asChild
                                >
                                  <button type="button">
                                    {outside && !showOutsideDays ? "" : day.day}
                                  </button>
                                </Primitive.TableCellTrigger>
                              </Primitive.TableCell>
                            )
                          })}
                        </Primitive.TableRow>
                      ))}
                    </Primitive.TableBody>
                  </Primitive.Table>
                </div>
              </Primitive.View>
            )
          }}
        </Primitive.Context>
      </Primitive.Root>
    </div>
  )
}
