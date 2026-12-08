import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: slider.scss. */
export const sliderRecipe = {
  slots: ["root", "label", "controlWrap", "control", "track", "range", "thumb"],
  base: {
    root: {
      display: "grid",
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: {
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
    controlWrap: {
      paddingInline: 0,
    },
    control: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
      },
    },
    track: {
      bg: "hairline",
      borderRadius: "3px",
    },
    range: {
      bg: "primary",
      borderRadius: "3px",
    },
    thumb: {
      transition:
        "transform 200ms cubic-bezier(.645,.045,.355,1), box-shadow 200ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      width: "var(--rd-slider-thumb)",
      height: "var(--rd-slider-thumb)",
      cursor: "grab",
      _dragging: {
        cursor: "grabbing",
      },
      _disabled: {
        borderColor: "placeholder",
      },
      border: "2px solid {colors.primary}",
      bg: "white",
      borderRadius: "50%",
      boxShadow: "none",
      "@media (hover: hover)": {
        _hover: {
          scale: "1.1",
        },
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          "--rd-slider-thumb": "20px",
          "--rd-slider-track": "6px",
        },
        label: {
          fontSize: "sm",
        },
      },
      md: {
        root: {
          "--rd-slider-thumb": "20px",
          "--rd-slider-track": "6px",
        },
        label: {
          fontSize: "md",
        },
      },
      lg: {
        root: {
          "--rd-slider-thumb": "20px",
          "--rd-slider-track": "6px",
        },
        label: {
          fontSize: "lg",
        },
      },
    },
    orientation: {
      horizontal: {
        control: {
          minHeight: "32px",
          width: "100%",
        },
        track: {
          height: "var(--rd-slider-track)",
          width: "100%",
        },
        range: {
          height: "var(--rd-slider-track)",
        },
        thumb: {
          insetBlockStart: "calc(50% - var(--rd-slider-thumb) / 2)",
        },
      },
      vertical: {
        controlWrap: {
          paddingInline: 0,
          paddingBlock: 0,
        },
        control: {
          height: "176px",
          width: "32px",
        },
        track: {
          width: "var(--rd-slider-track)",
          height: "100%",
        },
        range: {
          width: "var(--rd-slider-track)",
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
