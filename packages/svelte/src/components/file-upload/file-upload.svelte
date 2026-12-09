<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { onDestroy } from 'svelte'
  import { FileUpload as Primitive } from '@destyler-kit/svelte/file-upload'
  import { fileUploadOptions, fileUploadStatus, fileUploadTranslations, returnFileUploadFocus, createUploadRows, type UploadRow } from './model.js'
import type { FileUploadProps } from './types.js'

  const props: FileUploadProps = $props()
  const id = $props.id()
  let rows = $state.raw<UploadRow[]>([])
  const presence = createUploadRows(next => { rows = next })
  onDestroy(presence.dispose)
  const config = $derived(fileUploadOptions(props))
</script>

<Primitive.Root {...resolveRecipeApi('file-upload', props)} class={resolveSlotClass(props.slotProps,'root','rd-component rd-file-upload')} role="group" aria-label={props.label} accept={config.accept} maxFiles={config.maxFiles} maxFileSize={config.maxFileSize}
  disabled={props.disabled} allowDrop={false} preventDocumentDrop={false} translations={fileUploadTranslations}
  onFileChange={({ acceptedFiles }) => { presence.sync(acceptedFiles); props.onFilesChange?.([...acceptedFiles]) }}>
  <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
  <Primitive.HiddenInput />
  <Primitive.Trigger class={resolveSlotClass(props.slotProps,'trigger')} aria-label={`${config.triggerLabel}: ${props.label}`}>{config.triggerLabel}</Primitive.Trigger>
  <Primitive.Context>
    {#snippet render(upload)}
      {#if rows.length}
        <Primitive.ItemGroup class={resolveSlotClass(props.slotProps,'itemGroup')} data-rd-exiting-only={rows.every(row => row.exit) ? '' : undefined}>
          {#each rows as row (row.id)}
            <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} file={row.file} id={`${id}-item-${row.id}`}
              data-state={row.exit ? 'closed' : 'open'} inert={!!row.exit} aria-hidden={row.exit ? true : undefined}
              style={row.exit ? `position:absolute;top:${row.exit.top}px;left:${row.exit.left}px;width:${row.exit.width}px` : undefined}
              onanimationend={event => presence.animationEnd(row.id, event)}>
              <Primitive.ItemName class={resolveSlotClass(props.slotProps,'itemName')} id={`${id}-name-${row.id}`}>{row.file.name}</Primitive.ItemName>
              <Primitive.ItemDeleteTrigger class={resolveSlotClass(props.slotProps,'itemDeleteTrigger')} onclickcapture={event => presence.captureExit(row.id, event.currentTarget)} onclick={event => returnFileUploadFocus(event.currentTarget)}>Remove</Primitive.ItemDeleteTrigger>
            </Primitive.Item>
          {/each}
        </Primitive.ItemGroup>
      {/if}
      <p class={resolveSlotClass(props.slotProps,'status','rd-file-upload-status')} role="status">{fileUploadStatus(upload().acceptedFiles.length, upload().rejectedFiles)}</p>
    {/snippet}
  </Primitive.Context>
</Primitive.Root>
