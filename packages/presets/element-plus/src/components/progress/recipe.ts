import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: progress.scss. */
export const progressRecipe = {
  slots: ["root", "track", "range", "label", "valueText"],
  base: {
    root: {
      position: "relative",
      display: "flex",
      gap: "5px",
      alignItems: "center",
      fontFamily: "{fonts.body}",
      lineHeight: 1,
      color: "foreground",
      minWidth: 0,
    },
    // Element Plus's line Progress has no visible heading; Ready retains the
    // user-provided accessible name on the progressbar, unlike a plain percent.
    label: {
      position: "absolute",
      width: "1px",
      height: "1px",
      padding: 0,
      margin: 0,
      overflow: "hidden",
      whiteSpace: "nowrap",
      clipPath: "inset(50%)",
    },
    valueText: {
      display: "block",
      minWidth: "50px",
      flexShrink: 0,
      fontWeight: "normal",
      lineHeight: 1,
      color: "text",
    },
    track: {
      position: "relative",
      flex: "1 1 0%",
      minWidth: 0,
      overflow: "hidden",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      bg: "primaryWash",
      borderRadius: "100px",
      border: 0,
    },
    range: {
      height: "100%",
      _indeterminate: {
        width: "33.33%",
        position: "absolute",
        animation: "rd-element-progress-indeterminate 3s infinite",
        _reducedMotion: { animation: "none", left: 0 },
      },
      bg: "primary",
      borderRadius: "100px",
      transition: "width 600ms ease",
      _reducedMotion: { transition: "none" },
    },
  },
  variants: {
    size: {
      sm: {
        track: {
          height: "{sizes.progressTrack.sm}",
        },
        valueText: { fontSize: "13.6px" },
      },
      md: {
        track: {
          height: "{sizes.progressTrack.md}",
        },
        valueText: { fontSize: "14.4px" },
      },
      lg: {
        track: {
          height: "{sizes.progressTrack.lg}",
        },
        valueText: { fontSize: "15.2px" },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
