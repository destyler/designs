<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, useId } from 'vue'
import { FileUpload as Primitive } from '@destyler-kit/vue'
import { fileUploadOptions, fileUploadStatus, fileUploadTranslations, returnFileUploadFocus } from './model'
import type { FileUploadProps } from './types'

const props = withDefaults(defineProps<Omit<FileUploadProps, 'onFilesChange'>>(), { disabled: undefined })
defineOptions({ inheritAttrs: false })
const emit = defineEmits<{ filesChange: [files: readonly File[]] }>()
const id = useId()
const config = computed(() => fileUploadOptions(props))
function change({ acceptedFiles }: { acceptedFiles: File[] }) {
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
      <Primitive.ItemGroup :class="resolveSlotClass(props.slotProps,'itemGroup')" v-if="acceptedFiles.length">
        <Primitive.Item :class="resolveSlotClass(props.slotProps,'item')" v-for="(file, index) in acceptedFiles" :key="index" :file="file" :id="`${id}-item-${index}`">
          <Primitive.ItemName :class="resolveSlotClass(props.slotProps,'itemName')" :id="`${id}-name-${index}`">{{ file.name }}</Primitive.ItemName>
          <Primitive.ItemDeleteTrigger :class="resolveSlotClass(props.slotProps,'itemDeleteTrigger')" @click="returnFileUploadFocus($event.currentTarget)">Remove</Primitive.ItemDeleteTrigger>
        </Primitive.Item>
      </Primitive.ItemGroup>
      <p :class="resolveSlotClass(props.slotProps,'status','rd-file-upload-status')" role="status">{{ fileUploadStatus(acceptedFiles.length, rejectedFiles) }}</p>
    </Primitive.Context>
  </Primitive.Root>
</template>
