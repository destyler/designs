import type {
  ReadySlotProps,
  ReadySize,
  EditSlot,
} from "../../styled-system/recipe-contract.js"

export type EditProps = {
  /** Visual control density. Does not change the native value. */
  size?: ReadySize
  slotProps?: ReadySlotProps<EditSlot>
  /** Visible label and the accessible name of the text input. */
  label: string
  /** Initial single-line text, when not yet edited. */
  defaultValue?: string
  /** Text shown for an empty preview and as the input hint. */
  placeholder?: string
  maxLength?: number
  disabled?: boolean
  /** Called on explicit Save or non-composing Enter, including an unchanged save. */
  onValueCommit?: (value: string) => void
}
