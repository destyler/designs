import type { Recipe } from "@destyler-ui/system"

export const collapsibleRecipe = {
  slots: ["root", "trigger", "content"],
  base: {
    root: { color: "foreground", fontFamily: "{fonts.body}" },
    trigger: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      maxWidth: "100%",
      paddingInline: "12px",
      border: "1px solid {colors.outlineButtonBorder}",
      rounded: "md",
      bg: "surface",
      color: "{colors.foreground}",
      cursor: "pointer",
      fontWeight: "medium",
      _open: { bg: "highlight" },
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
      boxSizing: "border-box",
      gap: "6px",
      borderRadius: "{radii.lg}",
      boxShadow: "none",
      backgroundColor: "{colors.outlineButtonSurface}",
      padding: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      "&[aria-expanded=true]": {
        backgroundColor: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
      },
      "@media (hover: hover)": {
        _hover: {
          backgroundColor: "{colors.outlineButtonHover}",
          color: "{colors.foreground}",
        },
      },
    },
    content: { paddingBlockStart: 0 },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minH: "control.sm",
          fontSize: "0.8rem",
          height: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
        },
      },
      md: {
        trigger: {
          minH: "control.md",
          fontSize: "{fontSizes.md}",
          height: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
        },
      },
      lg: {
        trigger: {
          minH: "control.lg",
          fontSize: "{fontSizes.md}",
          height: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
