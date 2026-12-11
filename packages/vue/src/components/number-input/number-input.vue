<script setup lang="ts">
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { computed, useId, watchPostEffect } from "vue"
import { NumberInput as Primitive, useFieldContext } from "@destyler-kit/vue"
import { numberInputOptions } from "./model"
import type { NumberInputProps } from "./types"
import { describeField } from "../../hooks/field-api"

const props = withDefaults(
  defineProps<Omit<NumberInputProps, "onValueChange">>(),
  {
    disabled: undefined,
    required: undefined,
    readOnly: undefined,
    spinOnPress: undefined,
    stopSpinOnPointerLeave: undefined,
  },
)
const emit = defineEmits<{
  "update:value": [value: string]
  valueChange: [value: string]
}>()
const {
  element: root,
  root: readyRoot,
  slotClass,
} = useSlotRecipe("number-input", props)
const field = useFieldContext()
const id = useId()
const options = computed(() => numberInputOptions(props))
const text = computed(() =>
  describeField(
    id,
    props.description,
    props.error,
    field?.value?.ariaDescribedby,
  ),
)
watchPostEffect(() => {
  root.value?.querySelector("input")?.setCustomValidity(props.error ?? "")
})
function change({ value }: { value: string }) {
  emit("update:value", value)
  emit("valueChange", value)
}
</script>

<template>
  <div
    ref="root"
    :class="readyRoot.className"
    v-bind="{ ...readyRoot.attributes, ...readyRoot.recipe }"
  >
    <Primitive.Root
      :class="slotClass('root')"
      v-bind="options"
      :name="name"
      :form="form"
      :model-value="value"
      :default-value="defaultValue"
      :disabled="disabled"
      :required="required"
      :read-only="readOnly"
      :invalid="Boolean(error) || field?.invalid"
      @value-change="change"
    >
      <Primitive.Label :class="slotClass('label')">{{ label }}</Primitive.Label>
      <Primitive.Control :class="slotClass('control')">
        <Primitive.DecrementTrigger :class="slotClass('decrementTrigger')"
          ><span aria-hidden="true">−</span></Primitive.DecrementTrigger
        >
        <Primitive.Input
          :class="slotClass('input')"
          :aria-describedby="text.describedBy"
        />
        <Primitive.IncrementTrigger :class="slotClass('incrementTrigger')"
          ><span aria-hidden="true">+</span></Primitive.IncrementTrigger
        >
      </Primitive.Control>
    </Primitive.Root>
    <p
      v-if="text.hasDescription"
      :id="text.descriptionId"
      :class="slotClass('description', 'rd-description')"
    >
      {{ description }}
    </p>
    <p v-if="error" :id="text.errorId" :class="slotClass('error', 'rd-error')">
      {{ error }}
    </p>
  </div>
</template>
