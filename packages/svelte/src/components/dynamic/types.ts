import type {
  ReadySlotProps,
  ReadySize,
  DynamicSlot,
} from "../../styled-system/recipe-contract.js"

export type DynamicProps = {
  /** Visual control density. Does not change the native value. */
  size?: ReadySize
  slotProps?: ReadySlotProps<DynamicSlot>
  /** Visible label for the tag input. */
  label: string
  /** Initial tags; later changes do not change the current list. */
  defaultValue?: readonly string[]
  /** Maximum tag count. Defaults to 10. */
  maxTags?: number
  /** Maximum length of a single tag, measured in UTF-16 code units. Defaults to 48. */
  maxLength?: number
  disabled?: boolean
  /** When given, submits one JSON-encoded array under this name. */
  name?: string
  onValueChange?: (value: readonly string[]) => void
}
