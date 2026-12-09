import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: color-picker.scss, color-picker-panel.scss; inline hex/predefine adaptation. */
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
      // Kit's disabled root carries the state; the plain label/value swatch
      // do not. Theme Chalk fades the color sample to 30%.
      _disabled: {
        "& > label[for]": { color: "disabledText" },
        '& [data-part="swatch"]': { opacity: 0.3 },
      },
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
      width: "160px",
      flex: "1 1 100px",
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
        "&:hover:where(:not(:disabled,[data-disabled],[aria-disabled=true]))": {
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
      borderRadius: "{radii.xs}",
    },
    swatchTrigger: {
      boxSizing: "border-box",
      cursor: "pointer",
      padding: 0,
      backgroundColor: "var(--color)",
      _disabled: {
        opacity: 0.3,
        cursor: "not-allowed",
      },
      width: "20px",
      height: "20px",
      border: 0,
      borderRadius: "{radii.md}",
      transition: "box-shadow 300ms",
      _reducedMotion: { transition: "none" },
      _focusVisible: {
        outline: "2px solid {colors.primary}",
        outlineOffset: "2px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      "&[aria-pressed=true]": {
        boxShadow: "0 0 3px 2px {colors.primary}",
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
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
