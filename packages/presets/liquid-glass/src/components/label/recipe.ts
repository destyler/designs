import type { Recipe } from "@destyler-ui/system"

export const labelRecipe = {
  slots: ["root"],
  base: {
    root: {
      display: "flex",
      alignItems: "center",
      gap: "{spacing.sm}",
      userSelect: "none",
      color: "{colors.foreground}",
      fontWeight: "620",
      fontFamily: "{fonts.body}",
      lineHeight: "1",
      letterSpacing: "-.015em",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
