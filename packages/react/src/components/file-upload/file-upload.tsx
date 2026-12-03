import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useId } from 'react'
import { FileUpload as Primitive } from '@destyler-kit/react'
import { fileUploadOptions, fileUploadStatus, fileUploadTranslations, returnFileUploadFocus } from './model'
import type { FileUploadProps } from './types'

export function FileUpload(props: FileUploadProps) {
  const id = useId()
  const { triggerLabel, accept, maxFiles, maxFileSize } = fileUploadOptions(props)
  return <Primitive.Root {...resolveRecipeApi('file-upload', props)} className={resolveSlotClass(props.slotProps,'root','rd-component rd-file-upload')} role="group" aria-label={props.label} accept={accept} maxFiles={maxFiles} maxFileSize={maxFileSize}
    disabled={props.disabled} allowDrop={false} preventDocumentDrop={false} translations={fileUploadTranslations}
    onFileChange={({ acceptedFiles }) => props.onFilesChange?.([...acceptedFiles])}>
    <Primitive.Label className={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
    <Primitive.HiddenInput />
    <Primitive.Trigger className={resolveSlotClass(props.slotProps,'trigger')} aria-label={`${triggerLabel}: ${props.label}`}>{triggerLabel}</Primitive.Trigger>
    <Primitive.Context>{({ acceptedFiles, rejectedFiles }) => <>
      {acceptedFiles.length > 0 && <Primitive.ItemGroup className={resolveSlotClass(props.slotProps,'itemGroup')}>
        {acceptedFiles.map((file, index) => <Primitive.Item className={resolveSlotClass(props.slotProps,'item')} key={index} file={file} id={`${id}-item-${index}`}>
          <Primitive.ItemName className={resolveSlotClass(props.slotProps,'itemName')} id={`${id}-name-${index}`}>{file.name}</Primitive.ItemName>
          <Primitive.ItemDeleteTrigger className={resolveSlotClass(props.slotProps,'itemDeleteTrigger')} onClick={event => returnFileUploadFocus(event.currentTarget)}>Remove</Primitive.ItemDeleteTrigger>
        </Primitive.Item>)}
      </Primitive.ItemGroup>}
      <p className={resolveSlotClass(props.slotProps,'status','rd-file-upload-status')} role="status">{fileUploadStatus(acceptedFiles.length, rejectedFiles)}</p>
    </>}</Primitive.Context>
  </Primitive.Root>
}
