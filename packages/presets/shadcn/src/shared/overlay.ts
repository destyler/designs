import type { Style } from "@destyler-ui/system"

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

export const button: Style = {
  boxSizing: "border-box",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 0,
  maxWidth: "100%",
  border: "1px solid {colors.hairline}",
  borderRadius: "{radii.md}",
  boxShadow: "{shadows.control}",
  background: "{colors.surface}",
  color: "{colors.foreground}",
  paddingInline: "{spacing.md}",
  paddingBlock: "{spacing.xs}",
  cursor: "pointer",
  fontWeight: "{fontWeights.medium}",
  fontFamily: "{fonts.body}",
  overflowWrap: "anywhere",
  _focusVisible: focus,
  _disabled: disabled,
}

export const panel: Style = {
  boxSizing: "border-box",
  border: "1px solid {colors.hairline}",
  borderRadius: "{radii.md}",
  background: "{colors.popover}",
  color: "{colors.popoverForeground}",
  boxShadow: "{shadows.overlay}",
  fontFamily: "{fonts.body}",
  overflowWrap: "anywhere",
}

export const muted: Style = {
  color: "{colors.secondary}",
  fontSize: "{fontSizes.md}",
  lineHeight: "{lineHeights.normal}",
}

export const height = (size: "sm" | "md" | "lg"): Style => ({
  minBlockSize: "{sizes.control." + size + "}",
  fontSize: "{fontSizes." + size + "}",
})

export const sizing = (size: "sm" | "md" | "lg"): Style => ({
  padding: "{spacing." + size + "}",
  fontSize: "{fontSizes." + size + "}",
})
