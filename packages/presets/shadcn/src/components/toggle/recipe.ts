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
      gap: "sm",
      whiteSpace: "nowrap",
      lineHeight: "20px",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      outline: "none",
      overflowWrap: "anywhere",
      border: "1px solid {colors.input}",
      shadow: "control",
      rounded: "md",
      bg: "transparent",
      color: "foreground",
      fontWeight: "medium",
      cursor: "pointer",
      _hover: { bg: "highlight", color: "accentForeground" },
      _pressed: { bg: "highlight", color: "accentForeground" },
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          boxShadow: "none",
        },
      },
      _disabled: { opacity: "disabled", pointerEvents: "none" },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          minH: "control.sm",
          minW: "control.sm",
          fontSize: "md",
          paddingInline: "6px",
        },
      },
      md: {
        root: {
          minH: "control.md",
          minW: "control.md",
          fontSize: "md",
        },
      },
      lg: {
        root: {
          minH: "control.lg",
          minW: "control.lg",
          fontSize: "md",
          paddingInline: "10px",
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
