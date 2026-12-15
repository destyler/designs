<script setup lang="ts">
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { resolveRootApi, attachRootRef } from "../../hooks/dom-ref"
import { computed, ref, watch } from "vue"
import {
  Calendar as Primitive,
  parseDate,
  type UseCalendarContext,
} from "@destyler-kit/vue"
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

const parseIsoDate = (iso: string) => parseDate(iso)

const props = withDefaults(
  defineProps<Omit<CalendarProps, "onValueChange">>(),
  { showOutsideDays: true, allowOutsideDays: undefined },
)
const emit = defineEmits<{
  "update:value": [value: string]
  valueChange: [value: string]
}>()
const config = computed(() => calendarConstraints(parseIsoDate, props))
const navigation = computed(() => calendarNavigation(props))
const valueModel = computed(() =>
  props.value === undefined
    ? undefined
    : props.value === null
      ? []
      : [calendarDate(parseIsoDate, props.value)],
)
const initial = computed(() =>
  props.value === undefined && props.defaultValue != null
    ? [calendarDate(parseIsoDate, props.defaultValue)]
    : undefined,
)
function notify(date: string) {
  emit("update:value", date)
  emit("valueChange", date)
}
function change({ value }: { value: { toString(): string }[] }) {
  const next = value[0]?.toString()
  if (next && !config.value.blocks(next)) notify(next)
}
function target(calendar: UseCalendarContext["value"], offset: -1 | 1) {
  return calendarMonthTarget(
    calendar.visibleRange.start.toString(),
    offset,
    config.value.blocks,
  )
}
function request(
  calendar: UseCalendarContext["value"],
  date: string | undefined,
) {
  requestCalendarSelection(
    parseIsoDate,
    date,
    config.value.blocks,
    props.value,
    notify,
    (dates) =>
      calendar.setValue(dates as Parameters<typeof calendar.setValue>[0]),
  )
}
function controlledRequest(calendar: UseCalendarContext["value"]) {
  return navigation.value.selectMode && props.value !== undefined
    ? (date: string) => request(calendar, date)
    : undefined
}
const element = ref<HTMLDivElement>()
const readyRoot = computed(() =>
  resolveRootApi(props.rootProps, "rd-component rd-calendar"),
)
watch(
  [() => props.rootRef, element],
  ([callback, node], _, onCleanup) => {
    const cleanup = attachRootRef(callback, node)
    if (cleanup) onCleanup(cleanup)
  },
  { flush: "post" },
)
</script>

<template>
  <div
    ref="element"
    :class="readyRoot.className"
    v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('calendar', props) }"
  >
    <Primitive.Root
      :class="resolveSlotClass(props.slotProps, 'root')"
      inline
      selection-mode="single"
      :allow-outside-days="navigation.allowOutsideDays"
      :locale="locale ?? 'en-US'"
      time-zone="UTC"
      :min="config.min"
      :max="config.max"
      :model-value="valueModel"
      :focused-value="navigation.selectMode ? valueModel?.[0] : undefined"
      :default-value="initial"
      @value-change="change"
    >
      <Primitive.Context v-slot="calendar">
        <Primitive.View
          :class="resolveSlotClass(props.slotProps, 'view')"
          view="day"
        >
          <div
            :class="
              resolveSlotClass(props.slotProps, 'header', 'rd-calendar-header')
            "
            :data-rd-navigation="navigation.selectMode ? 'select' : undefined"
          >
            <template v-if="navigation.selectMode">
              <span
                :class="
                  resolveSlotClass(
                    props.slotProps,
                    'month',
                    'rd-calendar-month',
                  )
                "
                aria-live="polite"
                >{{ calendar.visibleRangeText.start }}</span
              >
              <div
                :class="
                  resolveSlotClass(
                    props.slotProps,
                    'controller',
                    'rd-calendar-controller',
                  )
                "
              >
                <button
                  type="button"
                  data-scope="calendar"
                  data-part="prev-trigger"
                  :class="resolveSlotClass(props.slotProps, 'prevTrigger')"
                  :disabled="!target(calendar, -1)"
                  @click="request(calendar, target(calendar, -1))"
                >
                  {{ navigation.previousLabel }}
                </button>
                <button
                  type="button"
                  :class="
                    resolveSlotClass(
                      props.slotProps,
                      'todayTrigger',
                      'rd-calendar-today',
                    )
                  "
                  :disabled="config.blocks(calendarToday())"
                  @click="request(calendar, calendarToday())"
                >
                  {{ navigation.todayLabel }}
                </button>
                <button
                  type="button"
                  data-scope="calendar"
                  data-part="next-trigger"
                  :class="resolveSlotClass(props.slotProps, 'nextTrigger')"
                  :disabled="!target(calendar, 1)"
                  @click="request(calendar, target(calendar, 1))"
                >
                  {{ navigation.nextLabel }}
                </button>
              </div>
            </template>
            <template v-else>
              <Primitive.PrevTrigger
                :class="resolveSlotClass(props.slotProps, 'prevTrigger')"
                type="button"
                >‹</Primitive.PrevTrigger
              >
              <span
                :class="
                  resolveSlotClass(
                    props.slotProps,
                    'month',
                    'rd-calendar-month',
                  )
                "
                aria-live="polite"
                >{{ calendar.visibleRangeText.start }}</span
              >
              <Primitive.NextTrigger
                :class="resolveSlotClass(props.slotProps, 'nextTrigger')"
                type="button"
                >›</Primitive.NextTrigger
              >
            </template>
          </div>
          <div
            @click.capture="
              (event) =>
                handleCalendarGridClick(event, controlledRequest(calendar))
            "
            @keydown.capture="
              (event) =>
                handleCalendarGridKey(
                  event,
                  config.blocks(calendar.focusedValue.toString()),
                  controlledRequest(calendar),
                )
            "
          >
            <Primitive.Table
              :class="resolveSlotClass(props.slotProps, 'table')"
              :aria-label="config.label"
            >
              <Primitive.TableHead
                :class="resolveSlotClass(props.slotProps, 'tableHead')"
                ><Primitive.TableRow
                  :class="resolveSlotClass(props.slotProps, 'tableRow')"
                >
                  <Primitive.TableHeader
                    :class="resolveSlotClass(props.slotProps, 'tableHeader')"
                    v-for="(day, i) in calendar.weekDays"
                    :key="i"
                    :title="day.long"
                    >{{
                      navigation.selectMode
                        ? day.short
                        : Array.from(day.short).slice(0, 2).join("")
                    }}</Primitive.TableHeader
                  >
                </Primitive.TableRow></Primitive.TableHead
              >
              <Primitive.TableBody
                :class="resolveSlotClass(props.slotProps, 'tableBody')"
              >
                <Primitive.TableRow
                  :class="resolveSlotClass(props.slotProps, 'tableRow')"
                  v-for="(week, i) in calendar.weeks"
                  :key="i"
                >
                  <Primitive.TableCell
                    :class="resolveSlotClass(props.slotProps, 'tableCell')"
                    v-for="day in week"
                    :key="day.toString()"
                    :value="day"
                    :disabled="config.disabledDates.has(day.toString())"
                  >
                    <Primitive.TableCellTrigger
                      :class="
                        resolveSlotClass(props.slotProps, 'tableCellTrigger')
                      "
                      as-child
                      ><button type="button">
                        {{
                          (day.compare(calendar.visibleRange.start) < 0 ||
                            day.compare(calendar.visibleRange.end) > 0) &&
                          props.showOutsideDays === false
                            ? ""
                            : day.day
                        }}
                      </button></Primitive.TableCellTrigger
                    >
                  </Primitive.TableCell>
                </Primitive.TableRow>
              </Primitive.TableBody>
            </Primitive.Table>
          </div>
        </Primitive.View>
      </Primitive.Context>
    </Primitive.Root>
  </div>
</template>
