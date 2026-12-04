<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, ref, watch } from 'vue'
import { Calendar as Primitive, parseDate } from '@destyler-kit/vue'
import { calendarConstraints, calendarDate, handleCalendarGridKey } from './model'
import type { CalendarProps } from './types'

const parseIsoDate = (iso: string) => parseDate(iso)

const props = withDefaults(defineProps<Omit<CalendarProps, 'onValueChange'>>(), { showOutsideDays: true })
const emit = defineEmits<{ 'update:value': [value: string]; valueChange: [value: string] }>()
const config = computed(() => calendarConstraints(parseIsoDate, props))
const valueModel = computed(() => props.value === undefined ? undefined : props.value === null ? [] : [calendarDate(parseIsoDate, props.value)])
const initial = computed(() => props.value === undefined && props.defaultValue != null ? [calendarDate(parseIsoDate, props.defaultValue)] : undefined)
function change({ value }: { value: { toString(): string }[] }) {
  const next = value[0]?.toString()
  if (next && !config.value.blocks(next)) {
    emit('update:value', next)
    emit('valueChange', next)
  }
}
const element = ref<HTMLDivElement>()
const readyRoot = computed(() => resolveRootApi(props.rootProps,'rd-component rd-calendar'))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('calendar', props) }">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" inline selection-mode="single" :allow-outside-days="false"
      :locale="locale ?? 'en-US'" time-zone="UTC" :min="config.min" :max="config.max"
      :model-value="valueModel" :default-value="initial" @value-change="change">
      <Primitive.Context v-slot="calendar">
        <Primitive.View :class="resolveSlotClass(props.slotProps, 'view')" view="day">
          <div :class="resolveSlotClass(props.slotProps, 'header', 'rd-calendar-header')">
            <Primitive.PrevTrigger :class="resolveSlotClass(props.slotProps, 'prevTrigger')" type="button">‹</Primitive.PrevTrigger>
            <span :class="resolveSlotClass(props.slotProps, 'month', 'rd-calendar-month')" aria-live="polite">{{ calendar.visibleRangeText.start }}</span>
            <Primitive.NextTrigger :class="resolveSlotClass(props.slotProps, 'nextTrigger')" type="button">›</Primitive.NextTrigger>
          </div>
          <div @keydown.capture="event => handleCalendarGridKey(event, config.blocks(calendar.focusedValue.toString()))">
            <Primitive.Table :class="resolveSlotClass(props.slotProps, 'table')" :aria-label="config.label">
              <Primitive.TableHead :class="resolveSlotClass(props.slotProps, 'tableHead')"><Primitive.TableRow :class="resolveSlotClass(props.slotProps, 'tableRow')">
                <Primitive.TableHeader :class="resolveSlotClass(props.slotProps, 'tableHeader')" v-for="(day, i) in calendar.weekDays" :key="i" :title="day.long">{{ Array.from(day.short).slice(0, 2).join('') }}</Primitive.TableHeader>
              </Primitive.TableRow></Primitive.TableHead>
              <Primitive.TableBody :class="resolveSlotClass(props.slotProps, 'tableBody')">
                <Primitive.TableRow :class="resolveSlotClass(props.slotProps, 'tableRow')" v-for="(week, i) in calendar.weeks" :key="i">
                  <Primitive.TableCell :class="resolveSlotClass(props.slotProps, 'tableCell')" v-for="day in week" :key="day.toString()" :value="day" :disabled="config.disabledDates.has(day.toString())">
                    <Primitive.TableCellTrigger :class="resolveSlotClass(props.slotProps, 'tableCellTrigger')" as-child><button type="button">{{ (day.compare(calendar.visibleRange.start) < 0 || day.compare(calendar.visibleRange.end) > 0) && props.showOutsideDays === false ? '' : day.day }}</button></Primitive.TableCellTrigger>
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
