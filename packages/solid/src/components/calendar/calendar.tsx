import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Index, createMemo, createEffect, onCleanup, untrack } from 'solid-js'
import { Calendar as Primitive, parseDate } from '@destyler-kit/solid/calendar'
import { calendarConstraints, calendarDate, handleCalendarGridKey } from './model'
import type { CalendarProps } from './types'

export type { CalendarProps } from './types'

const parseIsoDate = (iso: string) => parseDate(iso)

export function Calendar(props: CalendarProps) {
  const config = createMemo(() => calendarConstraints(parseIsoDate, props))
  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps,'rd-component rd-calendar'))
  createEffect(() => { const callback = props.rootRef; const cleanup = untrack(() => attachRootRef(callback, wrapper)); if (cleanup) onCleanup(cleanup) })
  return <div ref={wrapper} class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("calendar", props)}>
    <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} inline selectionMode="single" allowOutsideDays={false}
      locale={props.locale ?? 'en-US'} timeZone="UTC" min={config().min} max={config().max}
      value={props.value === undefined ? undefined : props.value === null ? [] : [calendarDate(parseIsoDate, props.value)]}
      defaultValue={props.value === undefined && props.defaultValue != null ? [calendarDate(parseIsoDate, props.defaultValue)] : undefined}
      onValueChange={({ value: dates }) => {
        const next = dates[0]?.toString()
        if (next && !config().blocks(next)) props.onValueChange?.(next)
      }}>
      <Primitive.Context>{calendar =>
        <Primitive.View class={resolveSlotClass(props.slotProps, 'view')} view="day">
          <div class={resolveSlotClass(props.slotProps, 'header', 'rd-calendar-header')}>
            <Primitive.PrevTrigger class={resolveSlotClass(props.slotProps, 'prevTrigger')} type="button">‹</Primitive.PrevTrigger>
            <span class={resolveSlotClass(props.slotProps, 'month', 'rd-calendar-month')} aria-live="polite">{calendar().visibleRangeText.start}</span>
            <Primitive.NextTrigger class={resolveSlotClass(props.slotProps, 'nextTrigger')} type="button">›</Primitive.NextTrigger>
          </div>
          <div on:keydown={{ capture: true, handleEvent: event => handleCalendarGridKey(event, config().blocks(calendar().focusedValue.toString())) }}>
            <Primitive.Table class={resolveSlotClass(props.slotProps, 'table')} aria-label={config().label}>
              <Primitive.TableHead class={resolveSlotClass(props.slotProps, 'tableHead')}><Primitive.TableRow class={resolveSlotClass(props.slotProps, 'tableRow')}>
                <Index each={calendar().weekDays}>{day => <Primitive.TableHeader class={resolveSlotClass(props.slotProps, 'tableHeader')} title={day().long}>{Array.from(day().short).slice(0, 2).join('')}</Primitive.TableHeader>}</Index>
              </Primitive.TableRow></Primitive.TableHead>
              <Primitive.TableBody class={resolveSlotClass(props.slotProps, 'tableBody')}>
                <Index each={calendar().weeks}>{week => <Primitive.TableRow class={resolveSlotClass(props.slotProps, 'tableRow')}>
                  <Index each={week()}>{day => {
                    const iso = () => day().toString()
                    const outside = () => day().compare(calendar().visibleRange.start) < 0 || day().compare(calendar().visibleRange.end) > 0
                    return <Primitive.TableCell class={resolveSlotClass(props.slotProps, 'tableCell')} value={day()} disabled={config().disabledDates.has(iso())}>
                      <Primitive.TableCellTrigger class={resolveSlotClass(props.slotProps, 'tableCellTrigger')} asChild={bindings => <button {...bindings()} type="button">{outside() && props.showOutsideDays === false ? '' : day().day}</button>} />
                    </Primitive.TableCell>
                  }}</Index>
                </Primitive.TableRow>}</Index>
              </Primitive.TableBody>
            </Primitive.Table>
          </div>
        </Primitive.View>
      }</Primitive.Context>
    </Primitive.Root>
  </div>
}
