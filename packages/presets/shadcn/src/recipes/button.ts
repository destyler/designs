import type { Style } from "@destyler-ui/system"

/** Shared translation of the pinned New York v4 buttonVariants CVA.
 * Ready slots that stand in for a shadcn Button reuse this surface; component
 * variants still own their layout and genuine non-button controls.
 */
export const buttonBase: Style = {
  boxSizing: "border-box",
  display: "inline-flex",
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",
  gap: "sm",
  minWidth: 0,
  maxWidth: "100%",
  minH: "control.md",
  paddingInline: "16px",
  paddingBlock: "8px",
  rounded: "md",
  border: 0,
  fontFamily: "{fonts.body}",
  fontSize: "md",
  fontWeight: "medium",
  lineHeight: "20px",
  whiteSpace: "nowrap",
  transitionProperty: "all",
  transitionDuration: "150ms",
  outline: "none",
  cursor: "pointer",
  _focusVisible: {
    outline: "2px solid transparent",
    outlineOffset: "2px",
    borderColor: "ring",
    boxShadow: "0 0 0 3px {colors.ringHalf}",
    _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
  },
  _disabled: { opacity: "disabled", pointerEvents: "none" },
  _invalid: {
    borderColor: "destructive",
    _focusVisible: { boxShadow: "0 0 0 3px {colors.invalidRing}" },
  },
}

export const primaryButton: Style = {
  ...buttonBase,
  bg: "primary",
  color: "onPrimary",
  _hover: {
    backgroundColor: "color-mix(in oklch,{colors.primary} 90%,transparent)",
  },
}

export const outlineButton: Style = {
  ...buttonBase,
  border: "1px solid {colors.input}",
  shadow: "control",
  bg: "surface",
  color: "foreground",
  _hover: { bg: "highlight", color: "accentForeground" },
}
