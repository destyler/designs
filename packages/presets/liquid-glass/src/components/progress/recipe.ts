import type { Recipe } from "@destyler-ui/system"
import { glassSheen } from "../../shared/material"

export const progressRecipe = {
  slots: ["root", "track", "range", "label", "valueText"],
  base: {
    root: {
      display: "flex",
      gap: "12px",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
      flexWrap: "wrap",
    },
    label: {
      display: "block",
      fontWeight: "{fontWeights.medium}",
    },
    valueText: {
      display: "none",
      color: "{colors.secondary}",
    },
    track: {
      position: "relative",
      w: "100%",
      overflow: "hidden auto",
      border: "0",
      rounded: "999px",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      bg: "{colors.glassWell}",
      shadow: "{shadows.glassWell}",
    },
    range: {
      h: "100%",
      bg: "{colors.primary}",
      transitionProperty: "all",
      transitionDuration: "150ms",
      backgroundImage: glassSheen,
      _reducedMotion: {
        transition: "none",
      },
      '&[data-state="indeterminate"]': {
        w: "33.33%",
      },
      _forcedColors: {
        bg: "Highlight",
        backgroundImage: "none",
      },
    },
  },
  variants: {
    size: {
      sm: {
        track: {
          h: "{sizes.progressTrack.sm}",
        },
        label: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        track: {
          h: "{sizes.progressTrack.md}",
        },
        label: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        track: {
          h: "{sizes.progressTrack.lg}",
        },
        label: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
