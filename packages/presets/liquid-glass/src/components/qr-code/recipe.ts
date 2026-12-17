import type { Recipe } from "@destyler-ui/system"
import { forcedGlassSurface, glassSheen } from "../../shared/material"

export const qrCodeRecipe = {
  slots: ["root", "frame", "pattern"],
  base: {
    root: {
      minInlineSize: "0",
      maxInlineSize: "100%",
    },
    frame: {
      display: "block",
      maxInlineSize: "100%",
      blockSize: "auto",
      bg: "{colors.glassFrame}",
      forcedColorAdjust: "none",
      backgroundImage: glassSheen,
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      _forcedColors: {
        ...forcedGlassSurface,
      },
    },
    pattern: {
      fill: "#111827",
    },
  },
} satisfies Recipe
