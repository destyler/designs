<script setup lang="ts">
import { resolveRecipeApi, resolveSlotClass, resolveRootApi, attachRootRef } from '../../shared/component-api'
import { computed, ref, useId, watchPostEffect, watch } from 'vue'
import { NumberInput as Primitive, useFieldContext } from '@destyler-kit/vue'
import { numberInputOptions, type NumberInputProps } from '../../shared/NumberInput'
import { describeField } from '../../shared/switch-description'

const props = withDefaults(defineProps<Omit<NumberInputProps, 'onValueChange'>>(), {
  disabled: undefined, required: undefined, readOnly: undefined,
})
const emit = defineEmits<{ 'update:value': [value: string]; valueChange: [value: string] }>()
const field = useFieldContext()
const id = useId()
const root = ref<HTMLDivElement>()
const options = computed(() => numberInputOptions(props))
const text = computed(() => describeField(id, props.description, props.error, field?.value?.ariaDescribedby))
watchPostEffect(() => { root.value?.querySelector('input')?.setCustomValidity(props.error ?? '') })
function change({ value }: { value: string }) {
  emit('update:value', value)
  emit('valueChange', value)
}
const readyRoot=computed(()=>resolveRootApi(props.rootProps))
watch([()=>props.rootRef,root],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="root" :class="readyRoot.className" v-bind="{...readyRoot.attributes,...resolveRecipeApi('number-input',{size})}">
    <Primitive.Root :class="resolveSlotClass(slotProps,'root')" v-bind="options" :name="name" :form="form" :model-value="value" :default-value="defaultValue"
      :disabled="disabled" :required="required" :read-only="readOnly"
      :invalid="Boolean(error) || field?.invalid" @value-change="change">
      <Primitive.Label :class="resolveSlotClass(slotProps,'label')">{{ label }}</Primitive.Label>
      <Primitive.Control :class="resolveSlotClass(slotProps,'control')">
        <Primitive.DecrementTrigger :class="resolveSlotClass(slotProps,'decrementTrigger')"><span aria-hidden="true">−</span></Primitive.DecrementTrigger>
        <Primitive.Input :class="resolveSlotClass(slotProps,'input')" :aria-describedby="text.describedBy" />
        <Primitive.IncrementTrigger :class="resolveSlotClass(slotProps,'incrementTrigger')"><span aria-hidden="true">+</span></Primitive.IncrementTrigger>
      </Primitive.Control>
    </Primitive.Root>
    <p v-if="text.hasDescription" :id="text.descriptionId" :class="resolveSlotClass(slotProps,'description','rd-description')">{{ description }}</p>
    <p v-if="error" :id="text.errorId" :class="resolveSlotClass(slotProps,'error','rd-error')">{{ error }}</p>
  </div>
</template>
