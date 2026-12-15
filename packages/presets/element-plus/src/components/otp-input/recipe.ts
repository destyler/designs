import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: input-otp.scss, input.scss. */
export const otpInputRecipe = {
  slots: ["root", "label", "control", "input"],
  base: {
    root: {
      display: "grid",
      minWidth: 0,
      gap: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: {
      lineHeight: "22px",
      marginBottom: "8px",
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
      display: "inline-flex",
      flexWrap: "nowrap",
      gap: "8px",
      alignItems: "center",
      minWidth: 0,
    },
    input: {
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      flex: "0 1 auto",
      lineHeight: 1,
      textAlign: "center",
      width: "28px",
      height: "{sizes.control.md}",
      border: 0,
      borderRadius: "{radii.md}",
      color: "text",
      bg: "transparent",
      boxShadow: "0 0 0 1px {colors.input} inset",
      outline: "none",
      fontFamily: "{fonts.body}",
      fontSize: "md",
      padding: 0,
      "@media (hover: hover)": {
        "&:hover:not(:disabled)": {
          boxShadow: "0 0 0 1px {colors.primaryLight5} inset",
        },
      },
      _focus: {
        boxShadow: "0 0 0 1px {colors.primary} inset",
        _hover: { boxShadow: "0 0 0 1px {colors.primary} inset" },
      },
      _focusVisible: {
        _forcedColors: { outline: "2px solid Highlight" },
      },
      _invalid: {
        boxShadow: "0 0 0 1px {colors.destructive} inset",
        _focus: { boxShadow: "0 0 0 1px {colors.destructive} inset" },
        _hover: { boxShadow: "0 0 0 1px {colors.destructive} inset" },
      },
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        boxShadow: "0 0 0 1px {colors.input} inset",
      },
      // The upstream outlined input leaves empty digits visually blank.
      "&::placeholder": { color: "placeholder" },
      '&[placeholder="○"]::placeholder': { opacity: 0 },
    },
  },
  variants: {
    size: {
      sm: {
        label: { fontSize: "sm" },
        control: { gap: "6px" },
        input: {
          width: "20px",
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          fontSize: "sm",
          paddingInline: 0,
        },
      },
      md: {
        control: { gap: "8px" },
        input: {
          width: "28px",
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "md",
          paddingInline: 0,
        },
      },
      lg: {
        control: { gap: "12px" },
        input: {
          width: "36px",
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
