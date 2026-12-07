import type { Style } from "@destyler-ui/system"

export const label: Style = {
  fontWeight: "medium",
  lineHeight: 1,
  userSelect: "none",
  overflowWrap: "anywhere",
}

export const helper: Style = {
  margin: 0,
  color: "secondary",
  fontSize: "md",
  lineHeight: "normal",
  overflowWrap: "anywhere",
}

export const focus: Style = {
  outline: "2px solid transparent",
  outlineOffset: "2px",
  borderColor: "ring",
  boxShadow: "0 0 0 3px {colors.ringHalf}",
  _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
}

export const disabled: Style = { opacity: "disabled", cursor: "not-allowed" }

export const control: Style = {
  boxSizing: "border-box",
  minWidth: 0,
  maxWidth: "100%",
  border: "1px solid {colors.input}",
  rounded: "md",
  shadow: "control",
  bg: "controlSurface",
  color: "foreground",
  font: "inherit",
  px: "md",
  _focusVisible: focus,
  _invalid: { borderColor: "destructive" },
  _disabled: disabled,
}

export const button: Style = {
  ...control,
  display: "inline-flex",
  justifyContent: "center",
  alignItems: "center",
  fontWeight: "medium",
  cursor: "pointer",
  overflowWrap: "anywhere",
  _hover: { bg: "highlight" },
}

export const primaryButton: Style = {
  ...button,
  bg: "primary",
  color: "onPrimary",
  borderColor: "primary",
  "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
    opacity: 0.9,
  },
}

export const grid: Style = {
  display: "grid",
  minWidth: 0,
  gap: "sm",
  fontFamily: "{fonts.body}",
  color: "foreground",
}

export const flex: Style = {
  display: "flex",
  flexWrap: "wrap",
  gap: "sm",
  alignItems: "center",
  minWidth: 0,
}

export const size = (...slots: string[]) =>
  Object.fromEntries(
    (["sm", "md", "lg"] as const).map((t) => [
      t,
      Object.fromEntries(
        slots.map((slot) => [
          slot,
          { minHeight: "{sizes.control." + t + "}", fontSize: t },
        ]),
      ),
    ]),
  )

export const defaultVariants = { size: "md" } as const
