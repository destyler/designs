import type { Style } from "@destyler-ui/system"

export const foreground = "{colors.foreground}"

export const surface = "{colors.surface}"

export const primary = "{colors.primary}"

export const onPrimary = "{colors.onPrimary}"

export const muted = "{colors.secondary}"

export const border = "1px solid {colors.hairline}"

export const radius = "{radii.md}"

export const focus: Style = {
  outline: "2px solid transparent",
  outlineOffset: "2px",
  borderColor: "{colors.ring}",
  boxShadow: "0 0 0 3px {colors.ringHalf}",
  _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
}

export const disabled: Style = {
  opacity: "{opacity.disabled}",
  cursor: "not-allowed",
}

export const selected: Style = {
  backgroundColor: primary,
  color: onPrimary,
  fontWeight: "{fontWeights.semibold}",
}

export const button: Style = {
  boxSizing: "border-box",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "{sizes.control.md}",
  border,
  borderRadius: radius,
  boxShadow: "{shadows.control}",
  backgroundColor: surface,
  color: foreground,
  "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
    backgroundColor: "{colors.highlight}",
  },
  paddingInline: "{spacing.3}",
  font: "inherit",
  cursor: "pointer",
  overflowWrap: "anywhere",
  _focusVisible: focus,
  _disabled: disabled,
}
