import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createUniqueId, For, Show } from 'solid-js'
import { FileUpload as Primitive } from '@destyler-kit/solid/file-upload'
import { fileUploadOptions, fileUploadStatus, fileUploadTranslations, returnFileUploadFocus } from './model'
import type { FileUploadProps } from './types'

export function FileUpload(props: FileUploadProps) {
  const id = createUniqueId()
  const config = createMemo(() => fileUploadOptions(props))
  return <Primitive.Root {...resolveRecipeApi('file-upload', props)} class={resolveSlotClass(props.slotProps,'root','rd-component rd-file-upload')} role="group" aria-label={props.label} accept={config().accept} maxFiles={config().maxFiles}
    maxFileSize={config().maxFileSize} disabled={props.disabled} allowDrop={false} preventDocumentDrop={false}
    translations={fileUploadTranslations} onFileChange={({ acceptedFiles }) => props.onFilesChange?.([...acceptedFiles])}>
    <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
    <Primitive.HiddenInput />
    <Primitive.Trigger class={resolveSlotClass(props.slotProps,'trigger')} aria-label={`${config().triggerLabel}: ${props.label}`}>{config().triggerLabel}</Primitive.Trigger>
    <Primitive.Context>{upload => <>
      <Show when={upload().acceptedFiles.length > 0}><Primitive.ItemGroup class={resolveSlotClass(props.slotProps,'itemGroup')}>
        <For each={upload().acceptedFiles}>{(file, index) => <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} file={file} id={`${id}-item-${index()}`}>
          <Primitive.ItemName class={resolveSlotClass(props.slotProps,'itemName')} id={`${id}-name-${index()}`}>{file.name}</Primitive.ItemName>
          <Primitive.ItemDeleteTrigger class={resolveSlotClass(props.slotProps,'itemDeleteTrigger')} onClick={event => returnFileUploadFocus(event.currentTarget)}>Remove</Primitive.ItemDeleteTrigger>
        </Primitive.Item>}</For>
      </Primitive.ItemGroup></Show>
      <p class={resolveSlotClass(props.slotProps,'status','rd-file-upload-status')} role="status">{fileUploadStatus(upload().acceptedFiles.length, upload().rejectedFiles)}</p>
    </>}</Primitive.Context>
  </Primitive.Root>
}
