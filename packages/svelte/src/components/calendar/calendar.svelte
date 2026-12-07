<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { Calendar as Primitive, parseDate } from '@destyler-kit/svelte/calendar'
  import { calendarConstraints, calendarDate, handleCalendarGridKey } from './model.js'
  import type { CalendarProps } from './types.js'

  const parseIsoDate = (iso: string) => parseDate(iso)

  let { value, defaultValue, disabledDates, label, min, max, locale = 'en-US', showOutsideDays = true, onValueChange, slotProps, rootProps, rootRef, size }: CalendarProps = $props()
  const config = $derived(calendarConstraints(parseIsoDate, { label, min, max, disabledDates }))
  let element: HTMLDivElement
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-calendar'))
  $effect(()=>{const callback=rootRef,node=element;return untrack(()=>attachRootRef(callback,node))})
</script>

<div bind:this={element} class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("calendar", { size })}>
  <Primitive.Root class={resolveSlotClass(slotProps, 'root')} inline selectionMode="single" allowOutsideDays={false}
    {locale} timeZone="UTC" min={config.min} max={config.max}
    value={value === undefined ? undefined : value === null ? [] : [calendarDate(parseIsoDate, value)]}
    defaultValue={value === undefined && defaultValue != null ? [calendarDate(parseIsoDate, defaultValue)] : undefined}
    onValueChange={({ value: dates }) => {
      const next = dates[0]?.toString()
      if (next && !config.blocks(next)) onValueChange?.(next)
    }}>
    <Primitive.Context>
      {#snippet render(calendar)}
        <Primitive.View class={resolveSlotClass(slotProps, 'view')} view="day">
          <div class={resolveSlotClass(slotProps, 'header', 'rd-calendar-header')}>
            <Primitive.PrevTrigger class={resolveSlotClass(slotProps, 'prevTrigger')} type="button">‹</Primitive.PrevTrigger>
            <span class={resolveSlotClass(slotProps, 'month', 'rd-calendar-month')} aria-live="polite">{calendar().visibleRangeText.start}</span>
            <Primitive.NextTrigger class={resolveSlotClass(slotProps, 'nextTrigger')} type="button">›</Primitive.NextTrigger>
          </div>
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div onkeydowncapture={event => handleCalendarGridKey(event, config.blocks(calendar().focusedValue.toString()))}>
            <Primitive.Table class={resolveSlotClass(slotProps, 'table')} aria-label={config.label}>
              <Primitive.TableHead class={resolveSlotClass(slotProps, 'tableHead')}><Primitive.TableRow class={resolveSlotClass(slotProps, 'tableRow')}>
                {#each calendar().weekDays as day (day.value.toString())}
                  <Primitive.TableHeader class={resolveSlotClass(slotProps, 'tableHeader')} title={day.long}>{Array.from(day.short).slice(0, 2).join('')}</Primitive.TableHeader>
                {/each}
              </Primitive.TableRow></Primitive.TableHead>
              <Primitive.TableBody class={resolveSlotClass(slotProps, 'tableBody')}>
                {#each calendar().weeks as week (week[0].toString())}
                  <Primitive.TableRow class={resolveSlotClass(slotProps, 'tableRow')}>
                    {#each week as day (day.toString())}
                      <Primitive.TableCell class={resolveSlotClass(slotProps, 'tableCell')} value={day} disabled={config.disabledDates.has(day.toString())}>
                        <Primitive.TableCellTrigger class={resolveSlotClass(slotProps, 'tableCellTrigger')} type="button">{(day.compare(calendar().visibleRange.start) < 0 || day.compare(calendar().visibleRange.end) > 0) && !showOutsideDays ? '' : day.day}</Primitive.TableCellTrigger>
                      </Primitive.TableCell>
                    {/each}
                  </Primitive.TableRow>
                {/each}
              </Primitive.TableBody>
            </Primitive.Table>
          </div>
        </Primitive.View>
      {/snippet}
    </Primitive.Context>
  </Primitive.Root>
</div>
