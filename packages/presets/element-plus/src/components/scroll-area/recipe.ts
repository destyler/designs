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
      overflow: "hidden",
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
        outlineOffset: "-2px",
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
      padding: 0,
      borderRadius: "4px",
      boxSizing: "border-box",
      bg: "transparent",
    },
    thumb: {
      transition: "background-color 300ms",
      _reducedMotion: { transition: "none" },
      display: "block",
      backgroundClip: "padding-box",
      boxSizing: "border-box",
      cursor: "pointer",
      border: "2px solid transparent",
      bg: "secondary",
      borderRadius: "4px !important",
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
