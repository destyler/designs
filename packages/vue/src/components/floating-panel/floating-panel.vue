<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'
import { FloatingPanel as Primitive } from '@destyler-kit/vue'
import { connectFloatingPanelFocus, createFloatingPanelLayout, floatingPanelGeometry, floatingPanelText } from './model'
import type { FloatingPanelProps } from './types'
import FloatingPanelContent from './content.vue'

const props = withDefaults(defineProps<Omit<FloatingPanelProps, 'onOpenChange'>>(), { open: undefined, defaultOpen: undefined })
const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>()
const text = computed(() => floatingPanelText(props.trigger, props.title, props.moveHint, props.closeLabel))
const id = useId()
const ids = { title: `${id}-title` }
const hintId = `${id}-movement`
const localOpen = ref(props.defaultOpen ?? false)
const expanded = computed(() => props.open ?? localOpen.value)
const root = ref<HTMLDivElement>()
const geometry = shallowRef(floatingPanelGeometry)
const layout = createFloatingPanelLayout(next => { geometry.value = next })
let disconnect: (() => void) | undefined
onMounted(() => {
  if (!root.value) return
  const disconnectFocus = connectFloatingPanelFocus(root.value)
  const disconnectLayout = layout.connect(root.value)
  disconnect = () => { disconnectFocus(); disconnectLayout() }
})
onBeforeUnmount(() => disconnect?.())
function change({ open: next }: { open: boolean }) {
  if (props.open === undefined) localOpen.value = next
  emit('update:open', next)
  emit('openChange', next)
}
const readyRoot=computed(()=>resolveRootApi(props.rootProps,'rd-component rd-floating-panel'))
watch([()=>props.rootRef,root],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="root" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('floating-panel', { size: props.size }) }">
    <Primitive.Root v-bind="geometry" :ids="ids" :open="expanded" :close-on-escape="true"
      :allow-overflow="false" :resizable="false" @open-change="change" @position-change="layout.position" @size-change="layout.size">
      <Primitive.Trigger :class="resolveSlotClass(props.slotProps, 'trigger', 'rd-button')" aria-haspopup="dialog" :aria-expanded="expanded">{{ text.trigger }}</Primitive.Trigger>
      <Primitive.Positioner :class="resolveSlotClass(props.slotProps, 'positioner')">
        <FloatingPanelContent :class="resolveSlotClass(props.slotProps, 'content')" :aria-describedby="hintId">
          <Primitive.Header :class="resolveSlotClass(props.slotProps, 'header')">
            <Primitive.DragTrigger :class="resolveSlotClass(props.slotProps, 'dragTrigger')"><Primitive.Title :class="resolveSlotClass(props.slotProps, 'title')">{{ text.title }}</Primitive.Title></Primitive.DragTrigger>
            <Primitive.CloseTrigger :class="resolveSlotClass(props.slotProps, 'closeTrigger', 'rd-button')">{{ text.closeLabel }}</Primitive.CloseTrigger>
          </Primitive.Header>
          <p :id="hintId" :class="resolveSlotClass(props.slotProps, 'hint', 'rd-floating-panel-hint')">{{ text.moveHint }}</p>
          <Primitive.Body :class="resolveSlotClass(props.slotProps, 'body')"><slot /></Primitive.Body>
        </FloatingPanelContent>
      </Primitive.Positioner>
    </Primitive.Root>
  </div>
</template>
