import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: input.scss, form-item.scss. */
export const fieldRecipe = {
  slots: ["root", "label", "input", "description", "error"],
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
      _disabled: {
        color: "disabledText",
      },
      fontSize: "md",
      fontWeight: "normal",
      color: "text",
      _invalid: {
        color: "destructive",
      },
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
      lineHeight: "20px",
      padding: "4px 10px",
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
      height: "{sizes.control.md}",
    },
    description: {
      margin: 0,
      fontSize: "sm",
      lineHeight: 1.5,
      overflowWrap: "anywhere",
      color: "secondary",
    },
    error: {
      margin: 0,
      fontSize: "sm",
      lineHeight: 1.5,
      overflowWrap: "anywhere",
      color: "destructive",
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
          paddingBlock: 0,
        },
      },
      md: {
        input: {
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "md",
          lineHeight: "24px",
          "@media (min-width: 768px)": {
            fontSize: "md",
            lineHeight: "20px",
          },
          paddingInline: "11px",
          paddingBlock: 0,
        },
      },
      lg: {
        input: {
          minHeight: "{sizes.control.lg}",
          fontSize: "md",
          height: "{sizes.control.lg}",
          paddingInline: "15px",
          paddingBlock: 0,
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
