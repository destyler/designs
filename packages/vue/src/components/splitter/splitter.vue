<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Splitter as Primitive } from '@destyler-kit/vue';
import { computed, ref, watch } from 'vue';
import { markSplitterPointerFocus, clearSplitterPointerFocus, preventSplitterHover, resolveSplitter, splitterFirstSize, splitterPanels } from './model'
import type { SplitterProps } from './types';

defineOptions({ inheritAttrs: false });
const props = defineProps<Omit<SplitterProps, 'onSizeChange'>>();
const emit = defineEmits<{ sizeChange: [size: number] }>();
const layout = computed(() => resolveSplitter(props));
function notify({ size }: { size: { id: string | number; size?: number }[] }) {
  const first = splitterFirstSize(size);
  if (first !== undefined) emit('sizeChange', first);
}
const element = ref<HTMLDivElement>()
const readyRoot = computed(() => resolveRootApi(props.rootProps,'rd-component rd-splitter'))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('splitter', { orientation: layout.orientation }) }" @pointerover.capture="preventSplitterHover" @pointerdown.capture="markSplitterPointerFocus" @keydown.capture="clearSplitterPointerFocus" @blur.capture="clearSplitterPointerFocus" :data-orientation="layout.orientation">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :default-size="layout.defaultSize" :orientation="layout.orientation" @size-change="notify">
      <Primitive.Panel :class="resolveSlotClass(props.slotProps, 'panel')" :id="splitterPanels.first"><slot name="first" /></Primitive.Panel>
      <Primitive.ResizeTrigger :class="resolveSlotClass(props.slotProps, 'resizeTrigger')" :id="splitterPanels.handle" :step="layout.step" :disabled="layout.disabled"
        type="button" :tabindex="layout.disabled ? -1 : 0" :aria-disabled="layout.disabled || undefined" :aria-label="layout.label" />
      <Primitive.Panel :class="resolveSlotClass(props.slotProps, 'panel')" :id="splitterPanels.second"><slot name="second" /></Primitive.Panel>
    </Primitive.Root>
  </div>
</template>
