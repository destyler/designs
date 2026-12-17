import type { Recipe } from "@destyler-ui/system"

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
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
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
    pattern: {
      fill: "#111827",
    },
  },
} satisfies Recipe
