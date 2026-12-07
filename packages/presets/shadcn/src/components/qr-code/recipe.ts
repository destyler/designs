import type { Recipe } from "@destyler-ui/system"

export const qrCodeRecipe = {
  slots: ["root", "frame", "pattern"],
  base: {
    // Machine-readable QR contrast intentionally remains theme-independent.
    root: { minInlineSize: 0, maxInlineSize: "100%" },
    frame: {
      display: "block",
      maxInlineSize: "100%",
      blockSize: "auto",
      backgroundColor: "#fff",
      forcedColorAdjust: "none",
    },
    pattern: { fill: "#111827" },
  },
  variants: {},
  defaultVariants: {},
} satisfies Recipe
