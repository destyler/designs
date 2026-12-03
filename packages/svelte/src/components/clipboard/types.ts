import type {
  ReadySlotProps,
  ReadySize,
  ClipboardSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface ClipboardProps extends ReadyRootOptions {
  /** Visual control density. Does not change the native value. */
  size?: ReadySize
  slotProps?: ReadySlotProps<ClipboardSlot>
  label: string
  /** Exact single-line text. An empty string cannot be copied with the button. */
  value: string
  copyLabel?: string
  pendingMessage?: string
  copiedMessage?: string
  errorMessage?: string
}
export type ClipboardPhase = "idle" | "pending" | "copied" | "error"
