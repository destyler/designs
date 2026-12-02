<script setup lang="ts">
import { resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api'
import { computed, useId, ref, watchPostEffect, watch } from 'vue'
import { Switch as Primitive, useFieldContext } from '@destyler-kit/vue'
import { validateAccessibleText } from '../../shared/accessible-text'
import { describeField } from '../../shared/switch-description'
import type { SwitchProps } from '../../shared/types'

const props = withDefaults(defineProps<Omit<SwitchProps, 'onCheckedChange'>>(), {
  checked: undefined, defaultChecked: undefined, disabled: undefined, required: undefined,
})
const emit = defineEmits<{ 'update:checked': [value: boolean]; checkedChange: [value: boolean] }>()
const field = useFieldContext()
const id = useId()
const element = ref<HTMLDivElement>()
const text = computed(() => describeField(id, props.description, props.error, field?.value?.ariaDescribedby))
watchPostEffect(() => { element.value?.querySelector('input')?.setCustomValidity(props.error ?? '') })
function change({ checked }: { checked: boolean }) {
  emit('update:checked', checked)
  emit('checkedChange', checked)
}
const root = computed(()=>resolveRootApi(props.rootProps))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
watch([()=>props.inputRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachNativeRef('switch',callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="element" :class="root.className" v-bind="{...root.attributes,...resolveRecipeApi('switch',{size})}">
    <Primitive.Root :class="resolveSlotClass(slotProps,'root')" :checked="checked" :default-checked="defaultChecked" :disabled="disabled" :required="required" :name="name" :value="value"
      :invalid="Boolean(error) || field?.invalid" @checked-change="change">
      <Primitive.Control :class="resolveSlotClass(slotProps,'control')"><Primitive.Thumb :class="resolveSlotClass(slotProps,'thumb')" /></Primitive.Control>
      <Primitive.Label :class="resolveSlotClass(slotProps,'label')">{{ validateAccessibleText(label, 'Switch', 'label') }}</Primitive.Label>
      <Primitive.HiddenInput role="switch" :aria-describedby="text.describedBy" />
    </Primitive.Root>
    <p v-if="text.hasDescription" :id="text.descriptionId" :class="resolveSlotClass(slotProps,'description','rd-description')">{{ description }}</p>
    <p v-if="error" :id="text.errorId" :class="resolveSlotClass(slotProps,'error','rd-error')">{{ error }}</p>
  </div>
</template>
