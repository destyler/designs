<script setup lang="ts">
import { resolveFieldApi, resolveSingleSelection, toSingleSelection, resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api'
import { validateAccessibleText } from '../../shared/accessible-text'
import { ref, computed, nextTick, watchPostEffect, watch, useId } from 'vue'
import { Select, createListCollection, useFieldContext } from '@destyler-kit/vue'
import HiddenSelect from './HiddenSelect.vue'
import type { SelectProps } from '../../shared/types'
import { validateSelectOptions } from '../../shared/select-options'
const props = withDefaults(defineProps<Omit<SelectProps, 'onValueChange'>>(), { required: undefined, disabled: undefined })
const emit = defineEmits<{ 'update:value': [value: string]; valueChange: [value: string] }>()
const local = ref(props.defaultValue ?? '')
const element = ref<HTMLDivElement>()
const emptyId=useId(), errorId=useId(), field=useFieldContext()
const descriptionId=useId()
const api = computed(() => resolveFieldApi(props, {description:descriptionId,error:errorId,empty:emptyId}, field?.value, props.options.length===0))
const describedBy = computed(() => api.value.accessibility.describedBy)
watchPostEffect(()=>{const error=props.error ?? '';element.value?.querySelector('select')?.setCustomValidity(error)})
const requested = computed(() => props.value ?? local.value)
// Keep a missing requested key pending without letting native SSR select the first option.
const selection = computed(() => resolveSingleSelection(requested.value, props.options))
const current = computed(() => selection.value.visibleValue)
const collection = computed(() => createListCollection({ items: validateSelectOptions(props.options) }))
function syncHidden() {
  const value = current.value
  const select = element.value?.querySelector('select')
  if (!select?.isConnected) return
  for (const option of select.options) option.toggleAttribute('selected', option.value === value)
  select.value = value
}
watchPostEffect((cleanup) => { current.value; props.options.map(item => item.value); const timer = setTimeout(syncHidden, 0); cleanup(() => clearTimeout(timer)) })
function change(values: string[]) {
  const value = toSingleSelection(values); local.value = value; emit('update:value', value); emit('valueChange', value)
  // Read the latest parent value after callbacks, including ignored controlled resets.
  void nextTick(() => setTimeout(syncHidden, 0))
}
function validateText() { validateAccessibleText(props.label, 'Select', 'label'); validateAccessibleText(props.emptyMessage ?? 'No options available', 'Select', 'emptyMessage'); return undefined }
const root = computed(()=>resolveRootApi(props.rootProps))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
watch([()=>props.triggerRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachNativeRef('select',callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>
<template>
  <div ref="element" :class="[validateText(),root.className]" v-bind="{...root.attributes,...resolveRecipeApi('select',{size,variant})}"><Select.Root :class="resolveSlotClass(slotProps,'root')" :required="required" :invalid="api.behavior.invalid" :collection="collection" :model-value="selection.primitiveValue" :name="name" :disabled="disabled" @value-change="change($event.value)">
    <Select.Label :class="resolveSlotClass(slotProps,'label')">{{ label }}</Select.Label><Select.Control :class="resolveSlotClass(slotProps,'control')"><Select.Trigger :class="resolveSlotClass(slotProps,'trigger')" :data-placeholder-shown="current ? undefined : ''" :aria-describedby="describedBy" :aria-required="api.accessibility.required"><Select.ValueText :class="resolveSlotClass(slotProps,'valueText')"><span>{{ options.find(item => item.value === current)?.label ?? placeholder ?? 'Choose an option' }}</span></Select.ValueText><Select.Indicator :class="resolveSlotClass(slotProps,'indicator')" aria-hidden="true">⌄</Select.Indicator></Select.Trigger></Select.Control>
    <p v-if="api.text.hasDescription" :id="descriptionId" :class="resolveSlotClass(slotProps,'description','rd-description')">{{ description }}</p>
    <p v-if="options.length === 0" :class="resolveSlotClass(slotProps,'empty','rd-empty')" :id="emptyId">{{ emptyMessage ?? 'No options available' }}</p>
    <Select.Positioner :class="resolveSlotClass(slotProps,'positioner')"><Select.Content :class="resolveSlotClass(slotProps,'content')"><Select.Item :class="resolveSlotClass(slotProps,'item')" v-for="item in options" :key="item.value" :item="item"><Select.ItemText :class="resolveSlotClass(slotProps,'itemText')">{{ item.label }}</Select.ItemText><Select.ItemIndicator :class="resolveSlotClass(slotProps,'itemIndicator')" aria-hidden="true">✓</Select.ItemIndicator></Select.Item></Select.Content></Select.Positioner><HiddenSelect :value="current" :options="options" :described-by="describedBy" />
  </Select.Root><p v-if="error" :id="errorId" :class="resolveSlotClass(slotProps,'error','rd-error')">{{ error }}</p></div>
</template>
