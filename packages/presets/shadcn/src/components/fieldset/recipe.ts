import type { Recipe } from "@destyler-ui/system"

export const fieldsetRecipe = {
  slots: ["root", "legend", "description"],
  base: {
    root: {
      minInlineSize: 0,
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      border: 0,
      margin: 0,
      color: "foreground",
      fontFamily: "{fonts.body}",
      _disabled: { opacity: "disabled" },
    },
    legend: {
      fontWeight: "medium",
      marginBlockEnd: "12px",
      paddingInline: "{spacing.1}",
      overflowWrap: "anywhere",
    },
    description: { textStyle: "helper", margin: 0 },
  },
  variants: {
    size: {
      sm: { root: { p: "sm" }, legend: { fontSize: "sm" } },
      md: { root: { p: "md" }, legend: { fontSize: "md" } },
      lg: { root: { p: "lg" }, legend: { fontSize: "lg" } },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
