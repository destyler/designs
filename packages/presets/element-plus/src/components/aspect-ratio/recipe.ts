import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: card.scss (adapted design patterns). */
export const aspectRatioRecipe = {
  slots: ["root", "content"],
  base: {
    root: {
      position: "relative",
      minInlineSize: 0,
      maxInlineSize: "100%",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    content: {
      minInlineSize: 0,
      minBlockSize: 0,
    },
  },
} satisfies Recipe
