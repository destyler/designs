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
      border: "1px solid {colors.hairline}",
      rounded: "md",
      bg: "surface",
      color: "foreground",
      cursor: "pointer",
      fontWeight: "medium",
      _open: { bg: "highlight" },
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
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
    },
    content: { paddingBlockStart: "12px" },
  },
  variants: {
    size: {
      sm: { trigger: { minH: "control.sm", fontSize: "sm" } },
      md: { trigger: { minH: "control.md", fontSize: "md" } },
      lg: { trigger: { minH: "control.lg", fontSize: "lg" } },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
