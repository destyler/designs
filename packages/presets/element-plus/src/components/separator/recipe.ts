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
      position: "relative",
      boxSizing: "border-box",
    },
  },
  variants: {
    orientation: {
      horizontal: {
        root: {
          display: "block",
          height: "1px",
          width: "100%",
          borderTop: "1px solid {colors.input}",
          margin: "24px 0",
        },
      },
      vertical: {
        root: {
          display: "inline-block",
          height: "1em",
          verticalAlign: "middle",
          alignSelf: "center",
          width: "1px",
          borderInlineStart: "1px solid {colors.input}",
          margin: "0 8px",
        },
      },
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
} satisfies Recipe
