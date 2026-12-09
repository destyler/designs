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
        cursor: "default",
      },
    },
    track: {
      bg: "hairline",
      borderRadius: "3px",
    },
    range: {
      bg: "primary",
      borderRadius: "3px 0 0 3px",
      _disabled: { bg: "placeholder" },
    },
    thumb: {
      transition:
        "scale 200ms ease, border-color 200ms ease, background-color 200ms ease",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      width: "var(--rd-slider-thumb)",
      height: "var(--rd-slider-thumb)",
      cursor: "grab",
      _dragging: {
        cursor: "grabbing",
        scale: "1.2",
      },
      _disabled: {
        borderColor: "placeholder",
        cursor: "not-allowed",
        scale: "1",
      },
      border: "2px solid {colors.primary}",
      bg: "white",
      borderRadius: "50%",
      boxShadow: "none",
      "@media (hover: hover)": {
        "&:hover:not([data-disabled])": {
          scale: "1.2",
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
          "--rd-slider-control": "{sizes.control.sm}",
        },
        label: {
          fontSize: "sm",
        },
      },
      md: {
        root: {
          "--rd-slider-thumb": "20px",
          "--rd-slider-track": "6px",
          "--rd-slider-control": "{sizes.control.md}",
        },
        label: {
          fontSize: "md",
        },
      },
      lg: {
        root: {
          "--rd-slider-thumb": "20px",
          "--rd-slider-track": "6px",
          "--rd-slider-control": "{sizes.control.lg}",
        },
        label: {
          fontSize: "lg",
        },
      },
    },
    orientation: {
      horizontal: {
        control: {
          minHeight: "var(--rd-slider-control)",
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
          borderRadius: "0 0 3px 3px",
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
