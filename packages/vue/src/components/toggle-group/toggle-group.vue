<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, ref, watch } from 'vue'
import { ToggleGroup as Primitive } from '@destyler-kit/vue'
import { toggleGroupModel } from './model'
import type { ToggleGroupProps } from './types'

const props = withDefaults(defineProps<Omit<ToggleGroupProps, 'onValueChange'>>(), {
  disabled: undefined, loopFocus: undefined,
})
const emit = defineEmits<{ 'update:value': [value: string[]]; valueChange: [value: string[]] }>()
const model = computed(() => toggleGroupModel(props))
function change({ value }: { value: string[] }) {
  emit('update:value', value)
  emit('valueChange', value)
}
const element=ref<HTMLDivElement>()
const readyRoot=computed(()=>resolveRootApi(props.rootProps,'rd-component rd-toggle-group'))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('toggle-group', props) }">
    <Primitive.Root :class="resolveSlotClass(props.slotProps,'root')" :aria-label="model.label" :aria-disabled="model.disabled || undefined"
      v-bind="model.disabled ? { tabindex: -1 } : {}"
      multiple roving-focus :model-value="model.value" :default-value="model.defaultValue"
      :disabled="model.disabled" :orientation="orientation" :loop-focus="loopFocus" @value-change="change">
      <Primitive.Item :class="resolveSlotClass(props.slotProps,'item')" v-for="item in items" :key="item.value" :value="item.value" :disabled="item.disabled">
        {{ item.label }}
      </Primitive.Item>
    </Primitive.Root>
  </div>
</template>
