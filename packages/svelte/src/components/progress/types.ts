import type {
  ReadySlotProps,
  ReadyRecipeOptions,
  ProgressSlot,
} from "../../styled-system/recipe-contract.js"

export type ProgressProps = ReadyRecipeOptions & {
  slotProps?: ReadySlotProps<ProgressSlot>
  /** Accessible progress name. Presets choose whether the name is visibly displayed. */
  label: string
  /** Pass null for indeterminate progress. Determinate values expose a normalized percentage in the valueText slot. */
  value: number | null
  min?: number
  max?: number
}
