<script setup lang="ts">
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"
import { resolveFieldApi } from "../../hooks/field-api"
import {
  resolveSingleSelection,
  toSingleSelection,
  validateSelectOptions,
} from "./model"
import { validateAccessibleText } from "../../utils/accessible-text"
import { ref, computed, nextTick, watchPostEffect, useId } from "vue"
import {
  Select,
  createListCollection,
  useFieldContext,
} from "@destyler-kit/vue"
import HiddenSelect from "./hidden-select.vue"
import EmptyMessage from "./empty-message.vue"
import type { SelectProps } from "./types"

const props = withDefaults(defineProps<Omit<SelectProps, "onValueChange">>(), {
  required: undefined,
  disabled: undefined,
})
const emit = defineEmits<{
  "update:value": [value: string]
  valueChange: [value: string]
}>()
const { element, root, slotClass } = useSlotRecipe("select", props)
useNativeControlRef("select", () => props.triggerRef, element)
const local = ref(props.defaultValue ?? "")
const emptyId = useId(),
  errorId = useId(),
  field = useFieldContext()
const descriptionId = useId()
const api = computed(() =>
  resolveFieldApi(
    props,
    { description: descriptionId, error: errorId, empty: emptyId },
    field?.value,
    props.options.length === 0,
  ),
)
const describedBy = computed(() => api.value.accessibility.describedBy)
watchPostEffect(() => {
  const error = props.error ?? ""
  element.value?.querySelector("select")?.setCustomValidity(error)
})
const requested = computed(() => props.value ?? local.value)
// Keep a missing requested key pending without letting native SSR select the first option.
const selection = computed(() =>
  resolveSingleSelection(requested.value, props.options),
)
const current = computed(() => selection.value.visibleValue)
const collection = computed(() =>
  createListCollection({ items: validateSelectOptions(props.options) }),
)
function syncHidden() {
  const value = current.value
  const select = element.value?.querySelector("select")
  if (!select?.isConnected) return
  for (const option of select.options)
    option.toggleAttribute("selected", option.value === value)
  select.value = value
}
watchPostEffect((cleanup) => {
  current.value
  props.options.map((item) => item.value)
  const timer = setTimeout(syncHidden, 0)
  cleanup(() => clearTimeout(timer))
})
function change(values: string[]) {
  const value = toSingleSelection(values)
  local.value = value
  emit("update:value", value)
  emit("valueChange", value)
  // Read the latest parent value after callbacks, including ignored controlled resets.
  void nextTick(() => setTimeout(syncHidden, 0))
}
function validateText() {
  validateAccessibleText(props.label, "Select", "label")
  validateAccessibleText(
    props.emptyMessage ?? "No options available",
    "Select",
    "emptyMessage",
  )
  return undefined
}
</script>
<template>
  <div
    ref="element"
    :class="[validateText(), root.className]"
    v-bind="{ ...root.attributes, ...root.recipe }"
  >
    <Select.Root
      :class="slotClass('root')"
      :required="required"
      :invalid="api.behavior.invalid"
      :collection="collection"
      :positioning="{ gutter: 4 }"
      :model-value="selection.primitiveValue"
      :name="name"
      :disabled="disabled"
      @value-change="change($event.value)"
    >
      <Select.Label :class="slotClass('label')">{{ label }}</Select.Label
      ><Select.Control :class="slotClass('control')"
        ><Select.Trigger
          :class="slotClass('trigger')"
          :data-placeholder-shown="current ? undefined : ''"
          :aria-describedby="describedBy"
          :aria-required="api.accessibility.required"
          ><Select.ValueText :class="slotClass('valueText')"
            ><span>{{
              options.find((item) => item.value === current)?.label ??
              placeholder ??
              "Choose an option"
            }}</span></Select.ValueText
          ><Select.Indicator :class="slotClass('indicator')" aria-hidden="true"
            >⌄</Select.Indicator
          ></Select.Trigger
        ></Select.Control
      >
      <p
        v-if="api.text.hasDescription"
        :id="descriptionId"
        :class="slotClass('description', 'rd-description')"
      >
        {{ description }}
      </p>
      <Select.Positioner :class="slotClass('positioner')"
        ><Select.Content
          :class="slotClass('content')"
          :aria-describedby="options.length === 0 ? emptyId : undefined"
          ><Select.Item
            :class="slotClass('item')"
            v-for="item in options"
            :key="item.value"
            :item="item"
            ><Select.ItemText :class="slotClass('itemText')">{{
              item.label
            }}</Select.ItemText
            ><Select.ItemIndicator
              :class="slotClass('itemIndicator')"
              aria-hidden="true"
              >✓</Select.ItemIndicator
            ></Select.Item
          ></Select.Content
        >
        <EmptyMessage
          v-if="options.length === 0"
          :class="slotClass('empty', 'rd-empty')"
          :id="emptyId"
          >{{ emptyMessage ?? "No options available" }}</EmptyMessage
        > </Select.Positioner
      ><HiddenSelect
        :value="current"
        :options="options"
        :described-by="describedBy"
      />
    </Select.Root>
    <p v-if="error" :id="errorId" :class="slotClass('error', 'rd-error')">
      {{ error }}
    </p>
  </div>
</template>
