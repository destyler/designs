import type {
  ReadySlotProps,
  ReadySize,
  ColorPickerSlot,
} from "../../styled-system/recipe-contract.js"

export interface ColorPickerProps {
  /** Visual control density. Does not change the native value. */
  size?: ReadySize
  slotProps?: ReadySlotProps<ColorPickerSlot>
  label: string
  /** An opaque color in #RRGGBB format, when controlled. */
  value?: string
  defaultValue?: string
  presets?: readonly string[]
  disabled?: boolean
  onValueChange?: (hex: string) => void
}
