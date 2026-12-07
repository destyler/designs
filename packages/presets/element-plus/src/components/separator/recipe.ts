import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: divider.scss. */
export const separatorRecipe = {
  slots: ["root"],
  base: {
    root: {
      minInlineSize: 0,
      margin: 0,
      flexShrink: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
      bg: "hairline",
    },
  },
  variants: {
    orientation: {
      horizontal: {
        root: {
          display: "block",
          height: "1px",
          margin: "24px 0",
        },
      },
      vertical: {
        root: {
          display: "inline-block",
          minBlockSize: "1em",
          alignSelf: "stretch",
          width: "1px",
          margin: "0 8px",
        },
      },
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
} satisfies Recipe
