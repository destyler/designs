import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useEffect, useId, useState } from 'react'
import { FileUpload as Primitive } from '@destyler-kit/react'
import { fileUploadOptions, fileUploadStatus, fileUploadTranslations, returnFileUploadFocus, createUploadRows, type UploadRow } from './model'
import type { FileUploadProps } from './types'

export function FileUpload(props: FileUploadProps) {
  const id = useId()
  const [rows, setRows] = useState<UploadRow[]>([])
  const [presence] = useState(() => createUploadRows(setRows))
  useEffect(() => presence.dispose, [presence])
  const { triggerLabel, accept, maxFiles, maxFileSize } = fileUploadOptions(props)
  return <Primitive.Root {...resolveRecipeApi('file-upload', props)} className={resolveSlotClass(props.slotProps,'root','rd-component rd-file-upload')} role="group" aria-label={props.label} accept={accept} maxFiles={maxFiles} maxFileSize={maxFileSize}
    disabled={props.disabled} allowDrop={false} preventDocumentDrop={false} translations={fileUploadTranslations}
    onFileChange={({ acceptedFiles }) => { presence.sync(acceptedFiles); props.onFilesChange?.([...acceptedFiles]) }}>
    <Primitive.Label className={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
    <Primitive.HiddenInput />
    <Primitive.Trigger className={resolveSlotClass(props.slotProps,'trigger')} aria-label={`${triggerLabel}: ${props.label}`}>{triggerLabel}</Primitive.Trigger>
    <Primitive.Context>{({ acceptedFiles, rejectedFiles }) => <>
      {rows.length > 0 && <Primitive.ItemGroup className={resolveSlotClass(props.slotProps,'itemGroup')} data-rd-exiting-only={rows.every(row => row.exit) ? '' : undefined}>
        {rows.map(row => <Primitive.Item className={resolveSlotClass(props.slotProps,'item')} key={row.id} file={row.file} id={`${id}-item-${row.id}`}
          data-state={row.exit ? 'closed' : 'open'} inert={!!row.exit} aria-hidden={row.exit ? true : undefined}
          style={row.exit ? { position: 'absolute', top: row.exit.top, left: row.exit.left, width: row.exit.width } : undefined}
          onAnimationEnd={event => presence.animationEnd(row.id, event)}>
          <Primitive.ItemName className={resolveSlotClass(props.slotProps,'itemName')} id={`${id}-name-${row.id}`}>{row.file.name}</Primitive.ItemName>
          <Primitive.ItemDeleteTrigger className={resolveSlotClass(props.slotProps,'itemDeleteTrigger')} onClickCapture={event => presence.captureExit(row.id, event.currentTarget)} onClick={event => returnFileUploadFocus(event.currentTarget)}>Remove</Primitive.ItemDeleteTrigger>
        </Primitive.Item>)}
      </Primitive.ItemGroup>}
      <p className={resolveSlotClass(props.slotProps,'status','rd-file-upload-status')} role="status">{fileUploadStatus(acceptedFiles.length, rejectedFiles)}</p>
    </>}</Primitive.Context>
  </Primitive.Root>
}
