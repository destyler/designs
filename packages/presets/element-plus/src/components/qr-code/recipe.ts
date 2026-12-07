import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: card.scss (adapted design patterns). */
export const qrCodeRecipe = {
  slots: ["root", "frame", "pattern"],
  base: {
    root: {
      minInlineSize: 0,
      maxInlineSize: "100%",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    frame: {
      display: "block",
      maxInlineSize: "100%",
      blockSize: "auto",
      forcedColorAdjust: "none",
      backgroundColor: "#fff",
    },
    pattern: {
      fill: "#000",
    },
  },
  variants: {},
  defaultVariants: {},
} satisfies Recipe
