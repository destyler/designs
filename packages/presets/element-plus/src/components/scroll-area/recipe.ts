import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: scrollbar.scss. */
export const scrollAreaRecipe = {
  slots: ["root", "viewport", "content", "scrollbar", "thumb", "corner"],
  base: {
    root: {
      position: "relative",
      minInlineSize: 0,
      maxInlineSize: "100%",
      fontFamily: "{fonts.body}",
      color: "foreground",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      bg: "surface",
    },
    viewport: {
      width: "100%",
      height: "100%",
      overscrollBehavior: "contain",
      scrollbarWidth: "none !important",
      "&::-webkit-scrollbar": {
        display: "none",
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    content: {
      p: 0,
    },
    scrollbar: {
      display: "flex",
      padding: "1px",
      boxSizing: "border-box",
      bg: "transparent",
    },
    thumb: {
      transition: "background-color 300ms, opacity 300ms",
      _reducedMotion: { transition: "none" },
      display: "block",
      backgroundClip: "padding-box",
      bg: "secondary",
      borderRadius: "4px",
      opacity: 0.3,
      "@media (hover: hover)": {
        _hover: {
          opacity: 0.5,
        },
      },
    },
    corner: {
      display: "block",
      bg: "transparent",
    },
  },
} satisfies Recipe
