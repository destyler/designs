import type {
  ReadySlotProps,
  ReadySize,
  ToastSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export interface ToastMessage {
  title: string
  description?: string
  tone?: "info" | "success"
  /** Whole milliseconds from 1000 to 30000. Defaults to 6000. */
  duration?: number
}
export interface ToastController {
  /** Returns an ID when shown, or undefined if unmounted or at capacity. */
  show(message: ToastMessage): string | undefined
  dismiss(id: string): void
}
export interface ToastProps extends ReadyRootOptions {
  /** Visual size of the component. */
  size?: ReadySize
  slotProps?: ReadySlotProps<ToastSlot>
  controller: ToastController
  label?: string
}
