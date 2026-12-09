import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: input.scss, form-item.scss. */
export const fieldRecipe = {
  slots: ["root", "label", "input", "description", "error"],
  base: {
    root: {
      display: "grid",
      minWidth: 0,
      gap: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
      "&:has(input[required]) [data-part=label]::before": {
        content: '"*"',
        color: "destructive",
        marginInlineEnd: "4px",
      },
    },
    label: {
      lineHeight: "22px",
      marginBottom: "8px",
      userSelect: "none",
      overflowWrap: "anywhere",
      fontSize: "md",
      fontWeight: "normal",
      color: "text",
    },
    input: {
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      width: "100%",
      border: 0,
      borderRadius: "{radii.md}",
      color: "text",
      bg: "controlSurface",
      boxShadow: "0 0 0 1px {colors.input} inset",
      outline: "none",
      fontFamily: "{fonts.body}",
      fontSize: "md",
      lineHeight: "30px",
      padding: "1px 11px",
      transition: "box-shadow 200ms cubic-bezier(.645,.045,.355,1)",
      _reducedMotion: { transition: "none" },
      "@media (hover: hover)": {
        "&:hover:not(:disabled)": {
          boxShadow: "0 0 0 1px {colors.inputHover} inset",
        },
      },
      _focus: {
        boxShadow: "0 0 0 1px {colors.primary} inset",
        "@media (hover: hover)": {
          _hover: { boxShadow: "0 0 0 1px {colors.primary} inset" },
        },
      },
      _focusVisible: {
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      _invalid: {
        boxShadow: "0 0 0 1px {colors.destructive} inset",
        _focus: { boxShadow: "0 0 0 1px {colors.destructive} inset" },
        _hover: { boxShadow: "0 0 0 1px {colors.destructive} inset" },
      },
      _disabled: {
        cursor: "not-allowed",
        color: "placeholder",
        bg: "disabledBg",
        boxShadow: "0 0 0 1px {colors.disabledBorder} inset",
      },
      "&::placeholder": {
        color: "placeholder",
      },
      height: "{sizes.control.md}",
    },
    description: {
      margin: "4px 0 0",
      fontSize: "sm",
      lineHeight: 1.5,
      overflowWrap: "anywhere",
      color: "secondary",
    },
    error: {
      margin: "2px 0 0",
      fontSize: "sm",
      lineHeight: 1,
      overflowWrap: "anywhere",
      color: "destructive",
    },
  },
  variants: {
    size: {
      sm: {
        label: { fontSize: "sm", lineHeight: "22px", marginBottom: "8px" },
        input: {
          height: "{sizes.control.sm}",
          lineHeight: "22px",
          fontSize: "sm",
          paddingInline: "7px",
        },
      },
      md: {
        label: { fontSize: "md", lineHeight: "22px", marginBottom: "8px" },
        input: {
          height: "{sizes.control.md}",
          lineHeight: "30px",
          fontSize: "md",
          paddingInline: "11px",
        },
      },
      lg: {
        label: { fontSize: "md", lineHeight: "22px", marginBottom: "8px" },
        input: {
          height: "{sizes.control.lg}",
          lineHeight: "38px",
          fontSize: "md",
          paddingInline: "15px",
        },
        error: { marginTop: "4px" },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
