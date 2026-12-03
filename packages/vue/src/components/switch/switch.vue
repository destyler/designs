<script setup lang="ts">
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"
import { computed, useId, watchPostEffect } from "vue"
import { Switch as Primitive, useFieldContext } from "@destyler-kit/vue"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import { describeField } from "../../../../shared/switch-description"
import type { SwitchProps } from "../../../../shared/types"

const props = withDefaults(
  defineProps<Omit<SwitchProps, "onCheckedChange">>(),
  {
    checked: undefined,
    defaultChecked: undefined,
    disabled: undefined,
    required: undefined,
  },
)
const emit = defineEmits<{
  "update:checked": [value: boolean]
  checkedChange: [value: boolean]
}>()
const { element, root, slotClass } = useSlotRecipe("switch", props)
useNativeControlRef("switch", () => props.inputRef, element)
const field = useFieldContext()
const id = useId()
const text = computed(() =>
  describeField(
    id,
    props.description,
    props.error,
    field?.value?.ariaDescribedby,
  ),
)
watchPostEffect(() => {
  element.value?.querySelector("input")?.setCustomValidity(props.error ?? "")
})
function change({ checked }: { checked: boolean }) {
  emit("update:checked", checked)
  emit("checkedChange", checked)
}
</script>

<template>
  <div
    ref="element"
    :class="root.className"
    v-bind="{ ...root.attributes, ...root.recipe }"
  >
    <Primitive.Root
      :class="slotClass('root')"
      :checked="checked"
      :default-checked="defaultChecked"
      :disabled="disabled"
      :required="required"
      :name="name"
      :value="value"
      :invalid="Boolean(error) || field?.invalid"
      @checked-change="change"
    >
      <Primitive.Control :class="slotClass('control')"
        ><Primitive.Thumb :class="slotClass('thumb')"
      /></Primitive.Control>
      <Primitive.Label :class="slotClass('label')">{{
        validateAccessibleText(label, "Switch", "label")
      }}</Primitive.Label>
      <Primitive.HiddenInput
        role="switch"
        :aria-describedby="text.describedBy"
      />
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
