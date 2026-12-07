import type { Recipe } from "@destyler-ui/system"

export const aspectRatioRecipe = {
  slots: ["root", "content"],
  base: {
    root: { position: "relative", minInlineSize: 0, maxInlineSize: "100%" },
    content: { minInlineSize: 0, minBlockSize: 0 },
  },
} satisfies Recipe
