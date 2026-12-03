<script setup lang="ts">
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"
import { resolveFieldApi } from "../../../../shared/component-api"
import type { CheckboxProps } from "../../../../shared/types"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import { ref, computed, useId, watchPostEffect } from "vue"
import { Checkbox, useFieldContext } from "@destyler-kit/vue"
const props = withDefaults(
  defineProps<Omit<CheckboxProps, "onCheckedChange">>(),
  { checked: undefined, required: undefined, disabled: undefined },
)
const emit = defineEmits<{
  "update:checked": [value: boolean]
  checkedChange: [value: boolean]
}>()
const { element, root, slotClass } = useSlotRecipe("checkbox", props)
useNativeControlRef("checkbox", () => props.inputRef, element)
const local = ref(props.defaultChecked ?? false)
const errorId = useId(),
  field = useFieldContext()
const descriptionId = useId()
const api = computed(() =>
  resolveFieldApi(
    props,
    { description: descriptionId, error: errorId },
    field?.value,
  ),
)
const describedBy = computed(() => api.value.accessibility.describedBy)
watchPostEffect(() => {
  const error = props.error ?? ""
  element.value?.querySelector("input")?.setCustomValidity(error)
})
const current = computed({
  get: () => props.checked ?? local.value,
  set: (value) => {
    local.value = value
    emit("update:checked", value)
    emit("checkedChange", value)
  },
})
function validateText() {
  validateAccessibleText(props.label, "Checkbox", "label")
  return undefined
}
</script>
<template>
  <div
    ref="element"
    :class="[validateText(), root.className]"
    v-bind="{ ...root.attributes, ...root.recipe }"
  >
    <Checkbox.Root
      :class="slotClass('root')"
      :required="required"
      :invalid="api.behavior.invalid"
      :checked="current"
      :name="name"
      :disabled="disabled"
      @checked-change="current = $event.checked === true"
    >
      <Checkbox.Control
        :class="slotClass('control')"
        :aria-describedby="describedBy"
        ><Checkbox.Indicator :class="slotClass('indicator')"
          ><svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="m5 12 4 4L19 6" /></svg></Checkbox.Indicator
      ></Checkbox.Control>
      <Checkbox.Label :class="slotClass('label')">{{ label }}</Checkbox.Label
      ><Checkbox.HiddenInput :aria-describedby="describedBy" />
    </Checkbox.Root>
    <p
      v-if="api.text.hasDescription"
      :id="descriptionId"
      :class="slotClass('description', 'rd-description')"
    >
      {{ description }}
    </p>
    <p v-if="error" :id="errorId" :class="slotClass('error', 'rd-error')">
      {{ error }}
    </p>
  </div>
</template>
