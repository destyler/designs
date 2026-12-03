import type {
  ReadySlotProps,
  SignatureSlot,
} from "../../styled-system/recipe-contract.js"

export type SignatureProps = {
  slotProps?: ReadySlotProps<SignatureSlot>
  label: string
  disabled?: boolean
  /** The completed SVG path data in local drawing-surface pixels. No raster or form export. */
  onPathsChange?: (paths: readonly string[]) => void
}
