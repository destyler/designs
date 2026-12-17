import type { Recipe } from "@destyler-ui/system"
import { forcedGlassSurface, glassSheen } from "../../shared/material"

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
      backgroundImage: glassSheen,
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
      _forcedColors: {
        ...forcedGlassSurface,
      },
    },
  },
} satisfies Recipe
