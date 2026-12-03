import type {
  ReadySlotProps,
  ProgressSlot,
} from "../../styled-system/recipe-contract"

export type ProgressProps = {
  slotProps?: ReadySlotProps<ProgressSlot>
  label: string
  /** Pass null for indeterminate progress. */
  value: number | null
  min?: number
  max?: number
}
