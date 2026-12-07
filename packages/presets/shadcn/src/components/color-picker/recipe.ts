import type { Recipe } from "@destyler-ui/system"

export const colorPickerRecipe = {
  slots: [
    "root",
    "control",
    "valueSwatch",
    "swatchGroup",
    "swatchTrigger",
    "label",
    "input",
  ],
  base: {
    root: {
      display: "grid",
      minWidth: 0,
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
      justifyItems: "start",
    },
    label: {
      fontWeight: "medium",
      lineHeight: 1,
      userSelect: "none",
      overflowWrap: "anywhere",
    },
    control: {
      display: "flex",
      flexWrap: "wrap",
      gap: "sm",
      alignItems: "center",
      minWidth: 0,
    },
    swatchGroup: {
      display: "flex",
      flexWrap: "wrap",
      gap: "sm",
      alignItems: "center",
      minWidth: 0,
    },
    input: {
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      border: "1px solid {colors.input}",
      rounded: "lg",
      shadow: "control",
      bg: "controlSurface",
      color: "foreground",
      font: "inherit",
      px: "md",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _invalid: { borderColor: "destructive" },
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
      width: "10ch",
      fontFamily: "ui-monospace,monospace",
      boxShadow: "none",
      paddingInline: "10px",
      "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
    },
    valueSwatch: {
      boxSizing: "border-box",
      border: "1px solid {colors.hairline}",
      rounded: "lg",
    },
    swatchTrigger: {
      boxSizing: "border-box",
      border: "1px solid {colors.hairline}",
      rounded: "lg",
      background: "var(--color)",
      cursor: "pointer",
      padding: 0,
      '&[aria-pressed="true"]': {
        outline: "2px solid {colors.primary}",
        outlineOffset: "1px",
      },
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
    },
  },
  variants: {
    size: {
      sm: {
        input: { minHeight: "{sizes.control.sm}", fontSize: "sm" },
        valueSwatch: {
          width: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
        },
        swatchTrigger: {
          width: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
        },
      },
      md: {
        input: { minHeight: "{sizes.control.md}", fontSize: "md" },
        valueSwatch: {
          width: "{sizes.control.md}",
          height: "{sizes.control.md}",
        },
        swatchTrigger: {
          width: "{sizes.control.md}",
          height: "{sizes.control.md}",
        },
      },
      lg: {
        input: { minHeight: "{sizes.control.lg}", fontSize: "lg" },
        valueSwatch: {
          width: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
        },
        swatchTrigger: {
          width: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
