import type { Recipe } from "@destyler-ui/system"
import { focusRing } from "../../shared/layout.js"

export const scrollAreaRecipe = {
  slots: ["root", "viewport", "content", "scrollbar", "thumb", "corner"],
  base: {
    root: {
      position: "relative",
      minInlineSize: 0,
      maxInlineSize: "100%",
      border: 0,
      bg: "surface",
      color: "foreground",
    },
    viewport: {
      width: "100%",
      height: "100%",
      borderRadius: "inherit",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      overscrollBehavior: "contain",
      _focusVisible: { ...focusRing, outlineOffset: "-3px" },
    },
    content: { p: "md" },
    scrollbar: { display: "none" },
    thumb: { display: "none" },
    corner: { display: "none" },
  },
} satisfies Recipe
