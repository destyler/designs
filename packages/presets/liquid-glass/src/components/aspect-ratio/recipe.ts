import type { Recipe } from "@destyler-ui/system"

export const aspectRatioRecipe = {
  slots: ["root", "content"],
  base: {
    root: {
      position: "relative",
      minInlineSize: "0",
      maxInlineSize: "100%",
    },
    content: {
      minInlineSize: "0",
      minBlockSize: "0",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
  },
} satisfies Recipe
