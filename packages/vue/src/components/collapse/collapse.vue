<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, ref, watch } from 'vue'
import { Collapse as Primitive } from '@destyler-kit/vue'
import { collapseItems, collapseValue } from './model'
import type { CollapseItem, CollapseProps } from './types'

const props = defineProps<Omit<CollapseProps, 'onValueChange'>>()
const emit = defineEmits<{ 'update:value': [value: string[]]; valueChange: [value: string[]] }>()
defineSlots<{ panel?: (props: { item: CollapseItem }) => unknown }>()
const known = computed(() => collapseItems(props.items))
function change({ value }: { value: string[] }) {
  emit('update:value', [...value])
  emit('valueChange', [...value])
}
const element = ref<HTMLDivElement>()
const readyRoot = computed(() => resolveRootApi(props.rootProps))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('collapse', props) }">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :model-value="collapseValue(known, multiple, value)"
      :default-value="value === undefined ? collapseValue(known, multiple, defaultValue) : undefined"
      :multiple="multiple" :collapsible="collapsible" :disabled="disabled" :orientation="orientation ?? 'vertical'"
      @value-change="change">
      <Primitive.Item :class="resolveSlotClass(props.slotProps, 'item')" v-for="item in items" :key="item.value" :value="item.value" :disabled="Boolean(disabled || item.disabled)">
        <div :class="resolveSlotClass(props.slotProps, 'heading', 'rd-collapse-heading')" role="heading" :aria-level="headingLevel ?? 3">
          <Primitive.ItemTrigger :class="resolveSlotClass(props.slotProps, 'itemTrigger')">
            <span>{{ item.label }}</span>
            <Primitive.ItemIndicator :class="resolveSlotClass(props.slotProps, 'itemIndicator')">⌄</Primitive.ItemIndicator>
          </Primitive.ItemTrigger>
        </div>
        <Primitive.ItemContent :class="resolveSlotClass(props.slotProps, 'itemContent')"><slot name="panel" :item="item">{{ item.content }}</slot></Primitive.ItemContent>
      </Primitive.Item>
    </Primitive.Root>
  </div>
</template>
