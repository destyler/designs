<script setup lang="ts">
import { useRecipeStyles } from "../../styled-system/use-slot-recipe"
import { resolveOrientation } from "../../styled-system/recipe-contract"
import { computed, useId } from "vue"
import { Radio as Primitive } from "@destyler-kit/vue"
import {
  radioItemIds,
  validateRadioGroup,
  type RadioGroupProps,
} from "../../../../shared/RadioGroup"

const props = withDefaults(
  defineProps<Omit<RadioGroupProps, "onValueChange">>(),
  {
    disabled: undefined,
    required: undefined,
  },
)
const emit = defineEmits<{
  "update:value": [value: string]
  valueChange: [value: string]
}>()
const { attributes, slotClass } = useRecipeStyles("radio-group", props)
const ids = radioItemIds(useId())
const options = computed(() => validateRadioGroup(props.label, props.items))
// The Vue primitive types modelValue as string; the reserved empty value keeps
// a null selection controlled without ever matching an item.
const modelValue = computed(() => (props.value === null ? "" : props.value))
function change({ value }: { value: string }) {
  if (value === "") return
  emit("update:value", value)
  emit("valueChange", value)
}
</script>

<template>
  <Primitive.Root
    :class="slotClass('root', 'rd-component rd-radio-group')"
    v-bind="attributes"
    :ids="ids"
    :model-value="modelValue"
    :default-value="defaultValue ?? undefined"
    :disabled="disabled"
    :name="name"
    :orientation="resolveOrientation('radio-group', orientation)"
    :aria-required="required || undefined"
    :aria-disabled="disabled || undefined"
    @value-change="change"
  >
    <Primitive.Label :class="slotClass('label')">{{ label }}</Primitive.Label>
    <div :class="slotClass('items', 'rd-radio-group-items')">
      <Primitive.Item
        :class="slotClass('item')"
        v-for="item in options"
        :key="item.value"
        :value="item.value"
        :disabled="item.disabled"
      >
        <Primitive.ItemControl :class="slotClass('itemControl')" />
        <Primitive.ItemText :class="slotClass('itemText')">{{
          item.label
        }}</Primitive.ItemText>
        <Primitive.ItemHiddenInput :required="required" />
      </Primitive.Item>
    </div>
  </Primitive.Root>
</template>
