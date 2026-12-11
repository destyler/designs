<script setup lang="ts">
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { computed, onBeforeUnmount, ref, useId } from "vue"
import {
  Combobox as Primitive,
  createListCollection,
  useFieldContext,
} from "@destyler-kit/vue"
import {
  comboboxOptions,
  comboboxPosition,
  comboboxText,
  comboboxTranslations,
  createComboboxFocusIntent,
  filterCombobox,
  selectedCombobox,
} from "./model"
import type { ComboboxOption, ComboboxProps } from "./types"
import EmptyStatus from "./empty-status.vue"
import { describeField } from "../../hooks/field-api"

const props = withDefaults(
  defineProps<Omit<ComboboxProps, "onValueChange">>(),
  { disabled: undefined, readOnly: undefined },
)
const emit = defineEmits<{
  "update:value": [value: string]
  valueChange: [value: string]
}>()
const {
  element: element,
  root: readyRoot,
  slotClass,
} = useSlotRecipe("combobox", props, "rd-component rd-combobox")
const intent = createComboboxFocusIntent()
onBeforeUnmount(intent.dispose)
const local = ref(props.defaultValue ?? "")
const query = ref<string | null>(null)
const open = ref(false)
const exitItems = ref<readonly ComboboxOption[] | null>(null)
const highlight = ref<string | null>(null)
const id = useId()
const field = useFieldContext()
const text = computed(() => comboboxText(props.label, props.emptyMessage))
const description = computed(() =>
  describeField(
    id,
    props.description,
    undefined,
    field?.value?.ariaDescribedby,
  ),
)
const options = computed(() => comboboxOptions(props.options))
const selected = computed(() =>
  selectedCombobox(options.value, props.value ?? local.value),
)
const items = computed(() => filterCombobox(options.value, query.value))
// Keep the popup's last painted items until presence has finished exiting.
const visibleItems = computed(() => exitItems.value ?? items.value)
const collection = computed(() => createListCollection({ items: items.value }))
// Vue's v0.0.5 declaration only allows a string or omission. The core uses
// null to clear the previous highlight; omission would retain a stale key.
const primitiveHighlight = computed(
  () =>
    (items.value.some((item) => item.value === highlight.value)
      ? highlight.value
      : null) as unknown as string | undefined,
)
const valueKeys = computed(() => (selected.value ? [selected.value.value] : []))
function change({ value }: { value: string[] }) {
  const next = value[0] ?? ""
  if (open.value) exitItems.value ??= items.value
  if (props.value === undefined) local.value = next
  query.value = null
  emit("update:value", next)
  emit("valueChange", next)
}
function highlightChange({
  highlightedValue,
}: {
  highlightedValue: string | null
}) {
  highlight.value = highlightedValue
}
function inputChange({ inputValue }: { inputValue: string }) {
  query.value = inputValue
}
function openChange({ open: next }: { open: boolean }) {
  if (next) exitItems.value = null
  else {
    exitItems.value ??= items.value
    query.value = null
  }
  open.value = next
}
</script>

<template>
  <div
    ref="element"
    :class="readyRoot.className"
    v-bind="{ ...readyRoot.attributes, ...readyRoot.recipe }"
  >
    <Primitive.Root
      :class="slotClass('root')"
      :collection="collection"
      :model-value="valueKeys"
      :input-value="query ?? selected?.label ?? ''"
      :highlighted-value="primitiveHighlight"
      @highlight-change="highlightChange"
      :disabled="disabled"
      :read-only="readOnly"
      :open-on-click="openOnFocus"
      :placeholder="placeholder"
      selection-behavior="preserve"
      :positioning="comboboxPosition"
      :translations="comboboxTranslations"
      @input-value-change="inputChange"
      @value-change="change"
      @open-change="openChange"
    >
      <Primitive.Label :class="slotClass('label')">{{
        text.label
      }}</Primitive.Label>
      <Primitive.Control :class="slotClass('control')">
        <Primitive.Context v-slot="api">
          <Primitive.Input
            :class="slotClass('input')"
            :aria-describedby="description.describedBy"
            @focus="intent.focus($event, openOnFocus, api.setOpen)"
          />
        </Primitive.Context>
        <Primitive.ClearTrigger
          :class="slotClass('clearTrigger')"
          :tabindex="0"
          @pointerdown.capture="openOnFocus && intent.suppress($event)"
          @click.capture="openOnFocus && intent.suppress($event)"
          ><span aria-hidden="true">×</span></Primitive.ClearTrigger
        >
        <Primitive.Trigger
          :class="slotClass('trigger')"
          @pointerdown.capture="openOnFocus && intent.suppress($event)"
          @click.capture="openOnFocus && intent.suppress($event)"
          ><span aria-hidden="true">⌄</span></Primitive.Trigger
        >
      </Primitive.Control>
      <Primitive.Positioner :class="slotClass('positioner')">
        <Primitive.Content
          :class="slotClass('content')"
          :aria-label="text.label"
          :inert="!open"
          :aria-hidden="!open"
        >
          <Primitive.Item
            :class="slotClass('item')"
            v-for="item in visibleItems"
            :key="item.value"
            :item="item"
          >
            <Primitive.ItemText :class="slotClass('itemText')">{{
              item.label
            }}</Primitive.ItemText>
            <Primitive.ItemIndicator
              :class="slotClass('itemIndicator')"
              aria-hidden="true"
              >✓</Primitive.ItemIndicator
            >
          </Primitive.Item>
        </Primitive.Content>
        <EmptyStatus
          v-if="!visibleItems.length"
          :open="open"
          :message="text.emptyMessage"
          :class="slotClass('empty', 'rd-combobox-empty')"
        />
      </Primitive.Positioner>
    </Primitive.Root>
    <p
      v-if="description.hasDescription"
      :id="description.descriptionId"
      :class="slotClass('description', 'rd-description')"
    >
      {{ props.description }}
    </p>
  </div>
</template>
