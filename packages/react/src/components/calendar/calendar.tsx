import { useEffect, useRef } from 'react'
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Calendar as Primitive, parseDate } from '@destyler-kit/react'
import { calendarConstraints, calendarDate, handleCalendarGridKey } from './model'
import type { CalendarProps } from './types'

export type { CalendarProps } from './types'

const parseIsoDate = (iso: string) => parseDate(iso)

export function Calendar({ value, defaultValue, locale = 'en-US', showOutsideDays = true, onValueChange, slotProps, rootProps, rootRef, ...props }: CalendarProps) {
  const config = calendarConstraints(parseIsoDate, props)
  const wrapper = useRef<HTMLDivElement>(null)
  const readyRoot = resolveRootApi(rootProps,'rd-component rd-calendar')
  useEffect(() => attachRootRef(rootRef, wrapper.current), [rootRef])
  return <div ref={wrapper} className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("calendar", props)}>
    <Primitive.Root className={resolveSlotClass(slotProps, 'root')} inline selectionMode="single" allowOutsideDays={false}
      locale={locale} timeZone="UTC" min={config.min} max={config.max}
      value={value === undefined ? undefined : value === null ? [] : [calendarDate(parseIsoDate, value)]}
      defaultValue={value === undefined && defaultValue != null ? [calendarDate(parseIsoDate, defaultValue)] : undefined}
      onValueChange={({ value: dates }) => {
        const next = dates[0]?.toString()
        if (next && !config.blocks(next)) onValueChange?.(next)
      }}>
      <Primitive.Context>{calendar =>
        <Primitive.View className={resolveSlotClass(slotProps, 'view')} view="day">
          <div className={resolveSlotClass(slotProps, 'header', 'rd-calendar-header')}>
            <Primitive.PrevTrigger className={resolveSlotClass(slotProps, 'prevTrigger')} type="button">‹</Primitive.PrevTrigger>
            <span className={resolveSlotClass(slotProps, 'month', 'rd-calendar-month')} aria-live="polite">{calendar.visibleRangeText.start}</span>
            <Primitive.NextTrigger className={resolveSlotClass(slotProps, 'nextTrigger')} type="button">›</Primitive.NextTrigger>
          </div>
          <div onKeyDownCapture={event => handleCalendarGridKey(event, config.blocks(calendar.focusedValue.toString()))}>
            <Primitive.Table className={resolveSlotClass(slotProps, 'table')} aria-label={config.label}>
              <Primitive.TableHead className={resolveSlotClass(slotProps, 'tableHead')}><Primitive.TableRow className={resolveSlotClass(slotProps, 'tableRow')}>
                {calendar.weekDays.map((day, i) => <Primitive.TableHeader className={resolveSlotClass(slotProps, 'tableHeader')} key={i} title={day.long}>{Array.from(day.short).slice(0, 2).join('')}</Primitive.TableHeader>)}
              </Primitive.TableRow></Primitive.TableHead>
              <Primitive.TableBody className={resolveSlotClass(slotProps, 'tableBody')}>
                {calendar.weeks.map((week, i) => <Primitive.TableRow className={resolveSlotClass(slotProps, 'tableRow')} key={i}>
                  {week.map(day => {
                    const iso = day.toString()
                    const outside = day.compare(calendar.visibleRange.start) < 0 || day.compare(calendar.visibleRange.end) > 0
                    return <Primitive.TableCell className={resolveSlotClass(slotProps, 'tableCell')} key={iso} value={day} disabled={config.disabledDates.has(iso)}>
                      <Primitive.TableCellTrigger className={resolveSlotClass(slotProps, 'tableCellTrigger')} asChild><button type="button">{outside && !showOutsideDays ? '' : day.day}</button></Primitive.TableCellTrigger>
                    </Primitive.TableCell>
                  })}
                </Primitive.TableRow>)}
              </Primitive.TableBody>
            </Primitive.Table>
          </div>
        </Primitive.View>
      }</Primitive.Context>
    </Primitive.Root>
  </div>
}
