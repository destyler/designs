<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, ref, watch } from 'vue'
import { Tabs as Primitive } from '@destyler-kit/vue'
import { validateTabs } from './model'
import type { TabsItem, TabsProps } from './types'

const props = defineProps<Omit<TabsProps, 'onValueChange'>>()
const emit = defineEmits<{ 'update:value': [value: string]; valueChange: [value: string] }>()
defineSlots<{ panel?: (props: { item: TabsItem }) => unknown }>()
const initial = computed(() => validateTabs(props.label, props.items, props.value, props.defaultValue))
function change({ value }: { value: string | null }) {
  if (value === null) return
  emit('update:value', value)
  emit('valueChange', value)
}
const element = ref<HTMLDivElement>()
const readyRoot = computed(() => resolveRootApi(props.rootProps))
watch([() => props.rootRef, element], ([callback, node], _, onCleanup) => { const cleanup = attachRootRef(callback, node); if (cleanup) onCleanup(cleanup) }, { flush: 'post' })
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('tabs', props) }">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :model-value="value" :default-value="initial"
      :orientation="orientation ?? 'horizontal'" :activation-mode="activationMode ?? 'automatic'"
      loop-focus composite @value-change="change">
      <Primitive.List :class="resolveSlotClass(props.slotProps, 'list')" :aria-label="label">
        <Primitive.Trigger :class="resolveSlotClass(props.slotProps, 'trigger')" v-for="item in items" :key="item.value"
          :value="item.value" :disabled="item.disabled"><span data-rd-tab-label>{{ item.label }}</span></Primitive.Trigger>
        <Primitive.Indicator :class="resolveSlotClass(props.slotProps, 'indicator')" aria-hidden="true" />
      </Primitive.List>
      <Primitive.Content :class="resolveSlotClass(props.slotProps, 'content')" v-for="item in items" :key="item.value" :value="item.value">
        <slot name="panel" :item="item">{{ item.content }}</slot>
      </Primitive.Content>
    </Primitive.Root>
  </div>
</template>
