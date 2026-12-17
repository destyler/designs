import type { Recipe } from "@destyler-ui/system"

export const scrollAreaRecipe = {
  slots: ["root", "viewport", "content", "scrollbar", "thumb", "corner"],
  base: {
    root: {
      position: "relative",
      minInlineSize: "0",
      maxInlineSize: "100%",
      border: "0",
      bg: "{colors.surface}",
      color: "{colors.foreground}",
      "&:has([data-part=viewport]:focus-visible)": {
        outline: "1px solid {colors.ringHalf}",
        outlineOffset: "0",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outlineColor: "Highlight",
          shadow: "none",
        },
      },
    },
    viewport: {
      w: "100%",
      h: "100%",
      rounded: "inherit",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      overscrollBehavior: "contain",
      outline: "none",
      scrollbarWidth: "none !important",
      "&:focus-visible": {
        outline: "none",
        shadow: "none",
      },
      "&::-webkit-scrollbar": {
        display: "none",
      },
    },
    content: {
      p: "0",
    },
    scrollbar: {
      display: "flex",
      p: "1px",
      boxSizing: "border-box",
      transitionProperty: "color,background-color",
      transitionDuration: "150ms",
      bg: "{colors.glassWell}",
      shadow: "{shadows.glassWell}",
    },
    thumb: {
      display: "block",
      bg: "{colors.hairline}",
      border: "1px solid transparent",
      backgroundClip: "padding-box",
      rounded: "999px",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderColor: "{colors.glassEdge}",
      shadow: "{shadows.glassKnob}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      _forcedColors: {
        backgroundImage: "none",
        shadow: "none",
      },
    },
    corner: {
      display: "block",
      bg: "transparent",
    },
  },
} satisfies Recipe
