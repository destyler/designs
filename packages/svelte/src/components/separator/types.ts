import type {
  ReadySlotProps,
  SeparatorSlot,
} from "../../styled-system/recipe-contract.js"

/** A noninteractive separator with the corresponding accessible orientation. */
export type SeparatorProps = {
  slotProps?: ReadySlotProps<SeparatorSlot>
  orientation?: "horizontal" | "vertical"
}
