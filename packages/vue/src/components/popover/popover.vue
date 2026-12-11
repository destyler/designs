<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, useId, ref, watch } from 'vue'
import { Popover as Primitive } from '@destyler-kit/vue'
import { popoverPositioning, popoverText, popoverWidth } from './model'
import type { PopoverProps } from './types'

const props = withDefaults(defineProps<Omit<PopoverProps, 'onOpenChange'>>(), { open: undefined, defaultOpen: undefined, showClose: true })
const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>()
const text = computed(() => popoverText(props.trigger, props.title, props.closeLabel, props.description))
const id = useId()
const ids = { title: `${id}-title`, description: `${id}-description` }
function change({ open }: { open: boolean }) {
  emit('update:open', open)
  emit('openChange', open)
}
const wrapper = ref<HTMLDivElement>()
const readyRoot=computed(()=>resolveRootApi(props.rootProps,'rd-component rd-popover'))
watch([()=>props.rootRef,wrapper],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('popover', { size: props.size }) }" ref="wrapper">
    <Primitive.Root :open="open" :default-open="defaultOpen" :modal="false" :portalled="false"
      :positioning="popoverPositioning(props.placement)" :ids="ids" @open-change="change">
      <Primitive.Trigger :class="resolveSlotClass(props.slotProps, 'trigger', 'rd-button')">{{ text.trigger }}</Primitive.Trigger>
      <Primitive.Positioner :class="resolveSlotClass(props.slotProps, 'positioner')">
        <Primitive.Content :style="{ inlineSize: popoverWidth(props.width) }" :class="resolveSlotClass(props.slotProps, 'content')" :aria-labelledby="text.title ? ids.title : undefined" :aria-label="text.title ? undefined : text.trigger" :aria-describedby="text.description ? ids.description : undefined">
          <Primitive.Title v-if="text.title" :class="resolveSlotClass(props.slotProps, 'title')">{{ text.title }}</Primitive.Title>
          <Primitive.Description :class="resolveSlotClass(props.slotProps, 'description')" v-if="text.description">{{ text.description }}</Primitive.Description>
          <div :class="resolveSlotClass(props.slotProps, 'body', 'rd-popover-body')"><slot /></div>
          <Primitive.CloseTrigger v-if="showClose" :class="resolveSlotClass(props.slotProps, 'closeTrigger', 'rd-button')" :aria-label="text.closeLabel">{{ text.closeLabel }}</Primitive.CloseTrigger>
        </Primitive.Content>
        <Primitive.Arrow :class="resolveSlotClass(props.slotProps, 'arrow')" aria-hidden="true">
          <Primitive.ArrowTip :class="resolveSlotClass(props.slotProps, 'arrowTip')" />
        </Primitive.Arrow>
      </Primitive.Positioner>
    </Primitive.Root>
  </div>
</template>
