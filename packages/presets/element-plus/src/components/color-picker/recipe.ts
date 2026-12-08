import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: color-picker.scss, color-picker-panel.scss. */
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
      justifyItems: "start",
      color: "foreground",
    },
    label: {
      lineHeight: "24px",
      userSelect: "none",
      overflowWrap: "anywhere",
      fontSize: "md",
      fontWeight: "normal",
      color: "text",
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "disabledText",
      },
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
      px: "md",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
        boxShadow: "0 0 0 1px {colors.disabledBorder} inset",
      },
      width: "100%",
      fontFamily: "ui-monospace,monospace",
      paddingInline: "11px",
      border: 0,
      borderRadius: "{radii.md}",
      color: "text",
      bg: "controlSurface",
      boxShadow: "0 0 0 1px {colors.input} inset",
      outline: "none",
      font: "inherit",
      transition: "box-shadow 200ms ease",
      _reducedMotion: { transition: "none" },
      "@media (hover: hover)": {
        _hover: {
          boxShadow: "0 0 0 1px {colors.inputHover} inset",
        },
      },
      _focus: {
        boxShadow: "0 0 0 1px {colors.primary} inset",
      },
      _focusVisible: {
        boxShadow: "0 0 0 1px {colors.primary} inset",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      _invalid: {
        boxShadow: "0 0 0 1px {colors.destructive} inset",
        _focusVisible: {
          boxShadow: "0 0 0 1px {colors.destructive} inset",
        },
      },
      "&::placeholder": {
        color: "placeholder",
      },
    },
    valueSwatch: {
      boxSizing: "border-box",
      border: "1px solid {colors.secondary}",
      borderRadius: "2px",
    },
    swatchTrigger: {
      boxSizing: "border-box",
      cursor: "pointer",
      padding: 0,
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
      },
      border: "1px solid {colors.input}",
      borderRadius: "4px",
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      "&[aria-pressed=true]": {
        borderColor: "primary",
        outline: "2px solid {colors.primaryLight5}",
      },
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minHeight: "{sizes.control.sm}",
          fontSize: "sm",
          height: "{sizes.control.sm}",
          paddingInline: "7px",
        },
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
        input: {
          minHeight: "{sizes.control.md}",
          fontSize: "md",
          height: "{sizes.control.md}",
          paddingInline: "11px",
        },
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
        input: {
          minHeight: "{sizes.control.lg}",
          fontSize: "md",
          height: "{sizes.control.lg}",
          paddingInline: "15px",
        },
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
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
