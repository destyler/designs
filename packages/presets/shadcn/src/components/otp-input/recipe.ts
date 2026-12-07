import type { Recipe } from "@destyler-ui/system"

export const otpInputRecipe = {
  slots: ["root", "label", "control", "input"],
  base: {
    root: {
      display: "grid",
      minWidth: 0,
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: {
      fontWeight: "medium",
      lineHeight: 1,
      userSelect: "none",
      overflowWrap: "anywhere",
    },
    control: {
      display: "flex",
      flexWrap: "nowrap",
      gap: 0,
      alignItems: "center",
      minWidth: 0,
    },
    input: {
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      border: "1px solid {colors.input}",
      rounded: "md",
      shadow: "control",
      bg: "controlSurface",
      color: "foreground",
      font: "inherit",
      px: "xs",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
        position: "relative",
        zIndex: 1,
      },
      _invalid: { borderColor: "destructive" },
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
      position: "relative",
      lineHeight: "20px",
      transitionProperty: "all",
      transitionDuration: "150ms",
      outline: "none",
      borderRadius: 0,
      borderInlineEndWidth: 0,
      "&:first-of-type": {
        borderStartStartRadius: "{radii.lg}",
        borderEndStartRadius: "{radii.lg}",
      },
      "&:last-of-type": {
        borderStartEndRadius: "{radii.lg}",
        borderEndEndRadius: "{radii.lg}",
        borderInlineEndWidth: "1px",
      },
      textAlign: "center",
      fontVariantNumeric: "tabular-nums",
      "&::placeholder": { color: "transparent" },
      boxShadow: "none",
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          width: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          fontSize: "md",
        },
      },
      md: {
        input: {
          width: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "md",
        },
      },
      lg: {
        input: {
          width: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          fontSize: "md",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
