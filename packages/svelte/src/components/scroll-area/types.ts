import type {
  ReadySlotProps,
  ScrollAreaSlot,
} from "../../styled-system/recipe-contract.js"

export type ScrollAreaProps = {
  slotProps?: ReadySlotProps<ScrollAreaSlot>
  /** Accessible name of the focusable scroll region. */
  label: string
  /** Maximum viewport height in CSS pixels. Defaults to 320. */
  maxHeight?: number
  orientation?: "vertical" | "horizontal" | "both"
}
