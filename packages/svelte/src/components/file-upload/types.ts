import type {
  ReadySlotProps,
  ReadySize,
  FileUploadSlot,
} from "../../styled-system/recipe-contract.js"

/**
 * A client-side file picker, not an uploader or a native form field.
 * Read accepted files via onFilesChange; there is no name, required, or automatic form reset.
 */
export interface FileUploadProps {
  /** Visual control density. Does not change the native value. */
  size?: ReadySize
  slotProps?: ReadySlotProps<FileUploadSlot>
  label: string
  triggerLabel?: string
  disabled?: boolean
  /** MIME types/extensions in file input syntax. This is UX validation, not content verification. */
  accept?: string | readonly string[]
  maxFiles?: number
  /** Maximum bytes per file. Omit for no limit. */
  maxFileSize?: number
  onFilesChange?: (files: readonly File[]) => void
}
