<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { ref, watchPostEffect, computed, watch } from 'vue'
import { Toast as Primitive, Toaster, createToaster } from '@destyler-kit/vue'
import { bindToastHost, readyToastGroup, toastMessageView } from './model'
import type { ToastProps } from './types'
import { validateAccessibleText } from '../../utils/accessible-text'

const props = withDefaults(defineProps<ToastProps>(), { label: 'Notifications' })
const host = ref<HTMLDivElement>()
const toaster = createToaster(readyToastGroup)
watchPostEffect(onCleanup => {
  if (host.value) onCleanup(bindToastHost(props.controller, toaster, host.value))
})
const readyRoot=computed(()=>resolveRootApi(props.rootProps,'rd-component rd-toast'))
watch([()=>props.rootRef,host],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('toast', { size: props.size }) }" ref="host">
    <Toaster :class="resolveSlotClass(props.slotProps, 'region')" :toaster="toaster" :aria-label="validateAccessibleText(label, 'Toast', 'label')" :aria-atomic="false">
      <template #default="{ id, meta }">
        <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :data-rd-toast-tone="toastMessageView(id, meta).tone" role="group" :aria-atomic="false" :tabindex="-1"
          :aria-labelledby="toastMessageView(id, meta).titleId" :aria-describedby="toastMessageView(id, meta).descriptionId">
          <div data-rd-slot="toast-body" :class="resolveSlotClass(props.slotProps, 'body')">
            <Primitive.Title :class="resolveSlotClass(props.slotProps, 'title')">{{ toastMessageView(id, meta).title }}</Primitive.Title>
            <Primitive.Description :class="resolveSlotClass(props.slotProps, 'description')" v-if="toastMessageView(id, meta).description">{{ toastMessageView(id, meta).description }}</Primitive.Description>
          </div>
          <Primitive.CloseTrigger :class="resolveSlotClass(props.slotProps, 'closeTrigger')" :aria-label="toastMessageView(id, meta).closeLabel"><span aria-hidden="true">×</span></Primitive.CloseTrigger>
        </Primitive.Root>
      </template>
    </Toaster>
  </div>
</template>
