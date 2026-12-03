import type {
  ReadySlotProps,
  AspectRatioSlot,
} from "../../styled-system/recipe-contract.js"

export type AspectRatioProps = {
  slotProps?: ReadySlotProps<AspectRatioSlot>
  /** Width divided by height. Uses a square when omitted. */
  ratio?: number
}
