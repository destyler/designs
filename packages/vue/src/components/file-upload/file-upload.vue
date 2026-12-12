<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, useId, shallowRef, onBeforeUnmount } from 'vue'
import { FileUpload as Primitive } from '@destyler-kit/vue'
import { fileUploadOptions, fileUploadStatus, fileUploadTranslations, returnFileUploadFocus, createUploadRows, type UploadRow } from './model'
import type { FileUploadProps } from './types'

const props = withDefaults(defineProps<Omit<FileUploadProps, 'onFilesChange'>>(), { disabled: undefined })
defineOptions({ inheritAttrs: false })
const emit = defineEmits<{ filesChange: [files: readonly File[]] }>()
const id = useId()
const rows = shallowRef<UploadRow[]>([])
const presence = createUploadRows(next => { rows.value = next })
onBeforeUnmount(presence.dispose)
const config = computed(() => fileUploadOptions(props))
function change({ acceptedFiles }: { acceptedFiles: File[] }) {
  presence.sync(acceptedFiles)
  emit('filesChange', [...acceptedFiles])
}
</script>

<template>
  <Primitive.Root v-bind="resolveRecipeApi('file-upload', props)" :class="resolveSlotClass(props.slotProps,'root','rd-component rd-file-upload')" role="group" :aria-label="label" :accept="config.accept" :max-files="config.maxFiles"
    :max-file-size="config.maxFileSize" :disabled="disabled" :allow-drop="false" :prevent-document-drop="false"
    :translations="fileUploadTranslations" @file-change="change">
    <Primitive.Label :class="resolveSlotClass(props.slotProps,'label')">{{ label }}</Primitive.Label>
    <Primitive.HiddenInput />
    <Primitive.Trigger :class="resolveSlotClass(props.slotProps,'trigger')" :aria-label="`${config.triggerLabel}: ${label}`">{{ config.triggerLabel }}</Primitive.Trigger>
    <Primitive.Context v-slot="{ acceptedFiles, rejectedFiles }">
      <Primitive.ItemGroup :class="resolveSlotClass(props.slotProps,'itemGroup')" v-if="rows.length" :data-rd-exiting-only="rows.every(row => row.exit) ? '' : undefined">
        <Primitive.Item :class="resolveSlotClass(props.slotProps,'item')" v-for="row in rows" :key="row.id" :file="row.file" :id="`${id}-item-${row.id}`"
          :data-state="row.exit ? 'closed' : 'open'" :inert="!!row.exit" :aria-hidden="row.exit ? true : undefined"
          :style="row.exit ? { position: 'absolute', top: row.exit.top + 'px', left: row.exit.left + 'px', width: row.exit.width + 'px' } : undefined"
          @animationend="presence.animationEnd(row.id, $event)">
          <Primitive.ItemName :class="resolveSlotClass(props.slotProps,'itemName')" :id="`${id}-name-${row.id}`">{{ row.file.name }}</Primitive.ItemName>
          <Primitive.ItemDeleteTrigger :class="resolveSlotClass(props.slotProps,'itemDeleteTrigger')" @click.capture="presence.captureExit(row.id, $event.currentTarget)" @click="returnFileUploadFocus($event.currentTarget)">Remove</Primitive.ItemDeleteTrigger>
        </Primitive.Item>
      </Primitive.ItemGroup>
      <p :class="resolveSlotClass(props.slotProps,'status','rd-file-upload-status')" role="status">{{ fileUploadStatus(acceptedFiles.length, rejectedFiles) }}</p>
    </Primitive.Context>
  </Primitive.Root>
</template>
