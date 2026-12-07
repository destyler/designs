import type { Recipe } from "@destyler-ui/system"

export const toggleRecipe = {
  slots: ["root"],
  base: {
    root: {
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      maxWidth: "100%",
      paddingInline: "8px",
      gap: "4px",
      whiteSpace: "nowrap",
      lineHeight: "20px",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      outline: "none",
      overflowWrap: "anywhere",
      border: "1px solid {colors.input}",
      shadow: "control",
      rounded: "lg",
      bg: "transparent",
      color: "foreground",
      fontWeight: "medium",
      cursor: "pointer",
      _pressed: { bg: "mutedSurface", color: "foreground" },
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _disabled: { opacity: "disabled", pointerEvents: "none" },
      boxShadow: "none",
      "@media (hover: hover)": {
        _hover: { bg: "mutedSurface", color: "foreground" },
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          minH: "{sizes.control.sm}",
          minW: "{sizes.control.sm}",
          fontSize: "0.8rem",
          paddingInline: "10px",
          h: "{sizes.control.sm}",
          rounded: "md",
        },
      },
      md: {
        root: {
          minH: "{sizes.control.md}",
          minW: "{sizes.control.md}",
          fontSize: "md",
          h: "{sizes.control.md}",
          paddingInline: "10px",
        },
      },
      lg: {
        root: {
          minH: "{sizes.control.lg}",
          minW: "{sizes.control.lg}",
          fontSize: "md",
          paddingInline: "10px",
          h: "{sizes.control.lg}",
        },
      },
    },
    variant: {
      outline: {},
      solid: {
        root: {
          bg: "highlight",
          borderColor: "transparent",
          _pressed: { bg: "primary", color: "onPrimary" },
        },
      },
    },
  },
  defaultVariants: { size: "md", variant: "outline" },
} satisfies Recipe
