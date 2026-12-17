import type { Recipe } from "@destyler-ui/system"

export const separatorRecipe = {
  slots: ["root"],
  base: {
    root: {
      minInlineSize: "0",
      border: "0",
      m: "0",
      flexShrink: "0",
      shadow: "0 1px 0 {colors.glassSheen}",
    },
  },
  variants: {
    orientation: {
      horizontal: {
        root: {
          display: "block",
          borderBlockStart: "1px solid {colors.hairline}",
        },
      },
      vertical: {
        root: {
          display: "inline-block",
          minBlockSize: "1em",
          alignSelf: "stretch",
          borderInlineStart: "1px solid {colors.hairline}",
        },
      },
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
} satisfies Recipe
