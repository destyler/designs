import type { Recipe } from "@destyler-ui/system"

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
      "&:has([data-part=viewport]:focus-visible)": {
        outline: "1px solid {colors.ringHalf}",
        outlineOffset: 0,
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outlineColor: "Highlight", boxShadow: "none" },
      },
    },
    viewport: {
      width: "100%",
      height: "100%",
      borderRadius: "inherit",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      overscrollBehavior: "contain",
      _focusVisible: { outline: "none", boxShadow: "none" },
      outline: "none",
      scrollbarWidth: "none !important",
      "&::-webkit-scrollbar": { display: "none" },
    },
    content: { p: 0 },
    scrollbar: {
      display: "flex",
      padding: "1px",
      boxSizing: "border-box",
      transitionProperty: "color,background-color",
      transitionDuration: "150ms",
      backgroundColor: "transparent",
    },
    thumb: {
      display: "block",
      backgroundColor: "{colors.hairline}",
      border: "1px solid transparent",
      backgroundClip: "padding-box",
      borderRadius: "999px",
    },
    corner: { display: "block", backgroundColor: "transparent" },
  },
} satisfies Recipe
