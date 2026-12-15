import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createUniqueId, createSignal, onCleanup, For, Show } from 'solid-js'
import { FileUpload as Primitive } from '@destyler-kit/solid/file-upload'
import { fileUploadOptions, fileUploadStatus, fileUploadTranslations, returnFileUploadFocus, createUploadRows, type UploadRow } from './model'
import type { FileUploadProps } from './types'

export function FileUpload(props: FileUploadProps) {
  const id = createUniqueId()
  const [rows, setRows] = createSignal<UploadRow[]>([])
  const presence = createUploadRows(setRows)
  onCleanup(presence.dispose)
  const config = createMemo(() => fileUploadOptions(props))
  return <Primitive.Root {...resolveRecipeApi('file-upload', props)} class={resolveSlotClass(props.slotProps,'root','rd-component rd-file-upload')} role="group" aria-label={props.label} accept={config().accept} maxFiles={config().maxFiles}
    maxFileSize={config().maxFileSize} disabled={props.disabled} allowDrop={false} preventDocumentDrop={false}
    translations={fileUploadTranslations} onFileChange={({ acceptedFiles }) => { presence.sync(acceptedFiles); props.onFilesChange?.([...acceptedFiles]) }}>
    <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
    <Primitive.HiddenInput />
    <Primitive.Trigger class={resolveSlotClass(props.slotProps,'trigger')} aria-label={`${config().triggerLabel}: ${props.label}`}>{config().triggerLabel}</Primitive.Trigger>
    <Primitive.Context>{upload => <>
      <Show when={rows().length > 0}><Primitive.ItemGroup class={resolveSlotClass(props.slotProps,'itemGroup')} data-rd-exiting-only={rows().every(row => row.exit) ? '' : undefined}>
        <For each={rows().map(row => row.id)}>{rowId => {
          const row = createMemo<UploadRow>(previous => rows().find(value => value.id === rowId) ?? previous, rows().find(value => value.id === rowId)!)
          return <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} file={row().file} id={`${id}-item-${rowId}`}
            data-state={row().exit ? 'closed' : 'open'} inert={!!row().exit} aria-hidden={row().exit ? true : undefined}
            style={row().exit ? { position: 'absolute', top: row().exit!.top + 'px', left: row().exit!.left + 'px', width: row().exit!.width + 'px' } : undefined}
            onAnimationEnd={event => presence.animationEnd(rowId, event)}>
          <Primitive.ItemName class={resolveSlotClass(props.slotProps,'itemName')} id={`${id}-name-${rowId}`}>{row().file.name}</Primitive.ItemName>
          <Primitive.ItemDeleteTrigger class={resolveSlotClass(props.slotProps,'itemDeleteTrigger')} ref={node => node.addEventListener("click", event => presence.captureExit(rowId, event.currentTarget), true)} onClick={event => returnFileUploadFocus(event.currentTarget)}>Remove</Primitive.ItemDeleteTrigger>
        </Primitive.Item>}}</For>
      </Primitive.ItemGroup></Show>
      <p class={resolveSlotClass(props.slotProps,'status','rd-file-upload-status')} role="status">{fileUploadStatus(upload().acceptedFiles.length, upload().rejectedFiles)}</p>
    </>}</Primitive.Context>
  </Primitive.Root>
}
