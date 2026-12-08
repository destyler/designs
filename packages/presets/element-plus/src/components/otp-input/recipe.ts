import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: input-otp.scss, input.scss. */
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
      flexWrap: "nowrap",
      gap: "8px",
      alignItems: "center",
      minWidth: 0,
    },
    input: {
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      px: "xs",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
        boxShadow: "0 0 0 1px {colors.disabledBorder} inset",
      },
      position: "relative",
      lineHeight: "20px",
      textAlign: "center",
      fontVariantNumeric: "tabular-nums",
      width: "100%",
      border: 0,
      borderRadius: "{radii.md}",
      color: "text",
      bg: "controlSurface",
      boxShadow: "0 0 0 1px {colors.input} inset",
      outline: "none",
      font: "inherit",
      paddingInline: "11px",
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
      padding: 0,
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          width: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          fontSize: "sm",
          paddingInline: 0,
        },
      },
      md: {
        input: {
          width: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "md",
          paddingInline: 0,
        },
      },
      lg: {
        input: {
          width: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          fontSize: "md",
          paddingInline: 0,
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
