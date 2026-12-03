import type {
  ReadySlotProps,
  FieldsetSlot,
} from "../../styled-system/recipe-contract"

export type FieldsetProps = {
  slotProps?: ReadySlotProps<FieldsetSlot>
  /** Visible legend and accessible group name. */
  legend: string
  description?: string
  disabled?: boolean
}
