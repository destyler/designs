import type {
  ReadySlotProps,
  QRCodeSlot,
} from "../../styled-system/recipe-contract.js"

export interface QRCodeProps {
  slotProps?: ReadySlotProps<QRCodeSlot>
  /** Nonblank Unicode text, at most 256 UTF-8 bytes; encoded locally and unchanged. */
  value: string
  /** The SVG image's accessible name. */
  label: string
  /** Preferred display size in CSS pixels, from 96 to 512. Defaults to 256. */
  size?: number
}
