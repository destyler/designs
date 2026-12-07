import type { Recipe } from "@destyler-ui/system"

export const labelRecipe = {
  slots: ["root"],
  base: {
    root: {
      display: "flex",
      alignItems: "center",
      gap: "sm",
      userSelect: "none",
      color: "foreground",
      fontWeight: "medium",
      fontFamily: "{fonts.body}",
      lineHeight: 1,
    },
  },
  variants: {
    size: {
      sm: { root: { fontSize: "sm" } },
      md: { root: { fontSize: "md" } },
      lg: { root: { fontSize: "lg" } },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
