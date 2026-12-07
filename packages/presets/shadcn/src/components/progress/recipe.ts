import type { Recipe } from "@destyler-ui/system"

export const progressRecipe = {
  slots: ["root", "track", "range", "label"],
  base: {
    root: {
      display: "grid",
      gap: "sm",
      color: "foreground",
      fontFamily: "{fonts.body}",
    },
    label: { display: "block", fontWeight: "medium" },
    track: {
      position: "relative",
      width: "100%",
      overflow: "hidden",
      border: 0,
      borderRadius: "999px",
      bg: "primaryWash",
      boxSizing: "border-box",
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
      sm: { track: { height: "6px" }, label: { fontSize: "sm" } },
      md: { track: { height: "8px" }, label: { fontSize: "md" } },
      lg: { track: { height: "10px" }, label: { fontSize: "lg" } },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
