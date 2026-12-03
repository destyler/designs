import type {
  ReadySlotProps,
  ColorPickerSlot,
} from "../../styled-system/recipe-contract.js"

export interface ColorPickerProps {
  slotProps?: ReadySlotProps<ColorPickerSlot>
  label: string
  /** An opaque color in #RRGGBB format, when controlled. */
  value?: string
  defaultValue?: string
  presets?: readonly string[]
  disabled?: boolean
  onValueChange?: (hex: string) => void
}
