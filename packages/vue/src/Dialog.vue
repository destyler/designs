<script setup lang="ts">
import { resolveRootApi, attachRootRef, attachNativeRef, resolveSlotClass, resolveRecipeApi } from '../../shared/component-api'
import type { DialogProps } from '../../shared/types'
import { validateAccessibleText } from '../../shared/accessible-text'
import { ref, computed, useId, watch } from 'vue'
import { Dialog } from '@destyler-kit/vue'
const props = withDefaults(defineProps<Omit<DialogProps, 'onOpenChange'>>(), { open: undefined })
const emit = defineEmits<{ 'update:open': [value: boolean]; openChange: [value: boolean] }>()
const element=ref<HTMLDivElement>()
const local = ref(props.defaultOpen ?? false)
// Own the optional description link; primitive presence detection runs only on open.
const descriptionId = useId()
const current = computed(() => props.open ?? local.value)
function change(value: boolean) { local.value = value; emit('update:open', value); emit('openChange', value) }
function validateText() { validateAccessibleText(props.trigger, 'Dialog', 'trigger'); validateAccessibleText(props.title, 'Dialog', 'title'); validateAccessibleText(props.closeLabel ?? 'Close', 'Dialog', 'closeLabel'); return undefined }
const root = computed(()=>resolveRootApi(props.rootProps))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
watch([()=>props.triggerRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachNativeRef('dialog',callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>
<template>
  <div ref="element" :class="[validateText(),root.className]" v-bind="{...root.attributes,...resolveRecipeApi('dialog',{size})}"><Dialog.Root :open="current" @open-change="change($event.open)">
    <Dialog.Trigger :class="resolveSlotClass(slotProps,'trigger','rd-button')">{{ trigger }}</Dialog.Trigger><Dialog.Backdrop :class="resolveSlotClass(slotProps,'backdrop')" /><Dialog.Positioner :class="resolveSlotClass(slotProps,'positioner')"><Dialog.Content :class="resolveSlotClass(slotProps,'content')" :aria-describedby="description ? descriptionId : undefined">
      <Dialog.Title :class="resolveSlotClass(slotProps,'title')">{{ title }}</Dialog.Title><Dialog.Description :class="resolveSlotClass(slotProps,'description')" v-if="description" :id="descriptionId">{{ description }}</Dialog.Description><div :class="resolveSlotClass(slotProps,'body','rd-dialog-body')"><slot /></div><Dialog.CloseTrigger :class="resolveSlotClass(slotProps,'closeTrigger','rd-button')">{{ closeLabel ?? 'Close' }}</Dialog.CloseTrigger>
    </Dialog.Content></Dialog.Positioner>
  </Dialog.Root></div>
</template>
