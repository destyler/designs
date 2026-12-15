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
  /** A committed #RRGGBB color (or #RRGGBBAA with showAlpha); empty clears it. */
  value?: string
  defaultValue?: string
  presets?: readonly string[]
  /** Enable the opacity channel and eight-digit hex colors. */
  showAlpha?: boolean
  clearable?: boolean
  disabled?: boolean
  onValueChange?: (hex: string) => void
  /** A draft color while editing the popover, before confirmation. */
  onActiveChange?: (hex: string) => void
}
