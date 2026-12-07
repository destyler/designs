import type { Recipe } from "@destyler-ui/system"

export const fieldsetRecipe = {
  slots: ["root", "legend", "description"],
  base: {
    root: {
      minInlineSize: 0,
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      border: 0,
      margin: 0,
      color: "foreground",
      fontFamily: "{fonts.body}",
      _disabled: { opacity: "disabled" },
      padding: 0,
    },
    legend: {
      fontWeight: "medium",
      marginBlockEnd: "6px",
      paddingInline: 0,
      overflowWrap: "anywhere",
    },
    description: { textStyle: "helper", margin: 0 },
  },
  variants: {
    size: {
      sm: { root: { p: 0 }, legend: { fontSize: "sm" } },
      md: { root: { p: 0 }, legend: { fontSize: "lg" } },
      lg: { root: { p: 0 }, legend: { fontSize: "lg" } },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
