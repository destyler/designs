import type { Recipe } from "@destyler-ui/system"

export const progressRecipe = {
  slots: ["root", "track", "range", "label"],
  base: {
    root: {
      display: "flex",
      gap: "12px",
      color: "foreground",
      fontFamily: "{fonts.body}",
      flexWrap: "wrap",
    },
    label: { display: "block", fontWeight: "medium" },
    track: {
      position: "relative",
      width: "100%",
      overflow: "hidden auto",
      border: 0,
      borderRadius: "999px",
      bg: "mutedSurface",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
    },
    range: {
      height: "100%",
      bg: "primary",
      transitionProperty: "all",
      transitionDuration: "150ms",
      _reducedMotion: { transition: "none" },
      _indeterminate: { width: "33.33%" },
      _forcedColors: { backgroundColor: "Highlight" },
    },
  },
  variants: {
    size: {
      sm: {
        track: { height: "{sizes.progressTrack.sm}" },
        label: { fontSize: "sm" },
      },
      md: {
        track: { height: "{sizes.progressTrack.md}" },
        label: { fontSize: "md" },
      },
      lg: {
        track: { height: "{sizes.progressTrack.lg}" },
        label: { fontSize: "lg" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
