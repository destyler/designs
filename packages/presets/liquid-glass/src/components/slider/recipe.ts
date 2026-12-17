import type { Recipe } from "@destyler-ui/system"

export const sliderRecipe = {
  slots: [
    "root",
    "label",
    "controlWrap",
    "control",
    "track",
    "range",
    "thumb",
    "valueText",
  ],
  base: {
    root: {
      display: "grid",
      gap: "{spacing.sm}",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    label: {
      fontWeight: "{fontWeights.medium}",
    },
    controlWrap: {
      px: "0",
    },
    control: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
    },
    track: {
      rounded: "999px",
      bg: "{colors.mutedSurface}",
      backgroundColor: "{colors.glassWell}",
      shadow: "{shadows.glassWell}",
      _forcedColors: {
        border: "1px solid CanvasText",
      },
    },
    range: {
      rounded: "999px",
      bg: "{colors.primary}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      _forcedColors: {
        bg: "Highlight",
        forcedColorAdjust: "none",
        backgroundImage: "none",
      },
    },
    valueText: {
      display: "none",
    },
    thumb: {
      boxSizing: "border-box",
      w: "var(--rd-slider-thumb)",
      h: "var(--rd-slider-thumb)",
      border: "1px solid {colors.ring}",
      shadow: "{shadows.small}",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      rounded: "50%",
      bg: "{colors.white}",
      cursor: "grab",
      boxShadow: "{shadows.glassKnob}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderColor: "{colors.glassEdge}",
      "&[data-dragging]": {
        cursor: "grabbing",
      },
      "&:is([data-disabled],:disabled)": {
        cursor: "not-allowed",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        outlineOffset: "2px",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      _forcedColors: {
        borderColor: "ButtonText",
        backgroundImage: "none",
        shadow: "none",
      },
      "@media (hover: hover)": {
        "&:hover": {
          shadow: "0 0 0 3px {colors.ringHalf}",
        },
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          "--rd-slider-thumb": "{sizes.sliderThumb.sm}",
          "--rd-slider-track": "{sizes.sliderTrack.sm}",
        },
        label: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        root: {
          "--rd-slider-thumb": "{sizes.sliderThumb.md}",
          "--rd-slider-track": "{sizes.sliderTrack.md}",
        },
        label: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          "--rd-slider-thumb": "{sizes.sliderThumb.lg}",
          "--rd-slider-track": "{sizes.sliderTrack.lg}",
        },
        label: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
    orientation: {
      horizontal: {
        control: {
          minH: "var(--rd-slider-track)",
          w: "100%",
        },
        track: {
          h: "var(--rd-slider-track)",
          w: "100%",
        },
        range: {
          h: "var(--rd-slider-track)",
        },
        thumb: {
          insetBlockStart: "calc(50% - var(--rd-slider-thumb) / 2)",
        },
      },
      vertical: {
        controlWrap: {
          px: "0",
          py: "0",
        },
        control: {
          h: "176px",
          w: "32px",
        },
        track: {
          w: "var(--rd-slider-track)",
          h: "100%",
        },
        range: {
          w: "var(--rd-slider-track)",
          insetInlineStart: "calc(50% - var(--rd-slider-track) / 2)",
        },
        thumb: {
          insetInlineStart: "calc(50% - var(--rd-slider-thumb) / 2)",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    orientation: "horizontal",
  },
} satisfies Recipe
