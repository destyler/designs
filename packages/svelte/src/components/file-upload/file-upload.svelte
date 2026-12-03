<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { FileUpload as Primitive } from '@destyler-kit/svelte/file-upload'
  import { fileUploadOptions, fileUploadStatus, fileUploadTranslations, returnFileUploadFocus } from './model.js'
import type { FileUploadProps } from './types.js'

  const props: FileUploadProps = $props()
  const id = $props.id()
  const config = $derived(fileUploadOptions(props))
</script>

<Primitive.Root {...resolveRecipeApi('file-upload', props)} class={resolveSlotClass(props.slotProps,'root','rd-component rd-file-upload')} role="group" aria-label={props.label} accept={config.accept} maxFiles={config.maxFiles} maxFileSize={config.maxFileSize}
  disabled={props.disabled} allowDrop={false} preventDocumentDrop={false} translations={fileUploadTranslations}
  onFileChange={({ acceptedFiles }) => props.onFilesChange?.([...acceptedFiles])}>
  <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
  <Primitive.HiddenInput />
  <Primitive.Trigger class={resolveSlotClass(props.slotProps,'trigger')} aria-label={`${config.triggerLabel}: ${props.label}`}>{config.triggerLabel}</Primitive.Trigger>
  <Primitive.Context>
    {#snippet render(upload)}
      {#if upload().acceptedFiles.length}
        <Primitive.ItemGroup class={resolveSlotClass(props.slotProps,'itemGroup')}>
          {#each upload().acceptedFiles as file, index}
            <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} {file} id={`${id}-item-${index}`}>
              <Primitive.ItemName class={resolveSlotClass(props.slotProps,'itemName')} id={`${id}-name-${index}`}>{file.name}</Primitive.ItemName>
              <Primitive.ItemDeleteTrigger class={resolveSlotClass(props.slotProps,'itemDeleteTrigger')} onclick={event => returnFileUploadFocus(event.currentTarget)}>Remove</Primitive.ItemDeleteTrigger>
            </Primitive.Item>
          {/each}
        </Primitive.ItemGroup>
      {/if}
      <p class={resolveSlotClass(props.slotProps,'status','rd-file-upload-status')} role="status">{fileUploadStatus(upload().acceptedFiles.length, upload().rejectedFiles)}</p>
    {/snippet}
  </Primitive.Context>
</Primitive.Root>
