import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: progress.scss. */
export const progressRecipe = {
  slots: ["root", "track", "range", "label"],
  base: {
    root: {
      display: "grid",
      gap: "8px",
      fontFamily: "{fonts.body}",
      flexWrap: "wrap",
      color: "foreground",
    },
    label: {
      display: "block",
      fontSize: "md",
      fontWeight: "normal",
      lineHeight: "24px",
      color: "text",
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "disabledText",
      },
    },
    track: {
      position: "relative",
      width: "100%",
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
        label: {
          fontSize: "sm",
        },
      },
      md: {
        track: {
          height: "{sizes.progressTrack.md}",
        },
        label: {
          fontSize: "md",
        },
      },
      lg: {
        track: {
          height: "{sizes.progressTrack.lg}",
        },
        label: {
          fontSize: "lg",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
