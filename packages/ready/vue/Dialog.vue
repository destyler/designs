<script setup lang="ts">
import { resolveRootApi, attachRootRef } from '../component-api'
import type { DialogProps } from '../types'
import { validateAccessibleText } from '../accessible-text'
import { ref, computed, useId, watch } from 'vue'
import { Dialog } from '@destyler-ui/vue'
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
</script>
<template>
  <div ref="element" :class="[validateText(),root.className]" v-bind="root.attributes"><Dialog.Root :open="current" @open-change="change($event.open)">
    <Dialog.Trigger class="rd-button">{{ trigger }}</Dialog.Trigger><Dialog.Backdrop /><Dialog.Positioner><Dialog.Content :aria-describedby="description ? descriptionId : undefined">
      <Dialog.Title>{{ title }}</Dialog.Title><Dialog.Description v-if="description" :id="descriptionId">{{ description }}</Dialog.Description><div class="rd-dialog-body"><slot /></div><Dialog.CloseTrigger class="rd-button">{{ closeLabel ?? 'Close' }}</Dialog.CloseTrigger>
    </Dialog.Content></Dialog.Positioner>
  </Dialog.Root></div>
</template>
