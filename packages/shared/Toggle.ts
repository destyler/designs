import type { ReadySlotProps, ToggleSlot, ReadyRootOptions } from './component-api.js'
/** A button with a stable visible label and an on/off pressed state. */
export interface ToggleProps extends ReadyRootOptions {
  slotProps?: ReadySlotProps<ToggleSlot>
  label: string
  /** Parent-owned pressed state; omit for an uncontrolled toggle. */
  pressed?: boolean
  /** Initial pressed state of an uncontrolled toggle. */
  defaultPressed?: boolean
  disabled?: boolean
  onPressedChange?: (pressed: boolean) => void
}
