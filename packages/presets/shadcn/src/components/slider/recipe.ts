import type { Recipe } from "@destyler-ui/system"

export const sliderRecipe = {
  slots: ["root", "label", "controlWrap", "control", "track", "range", "thumb"],
  base: {
    root: {
      display: "grid",
      gap: "sm",
      color: "foreground",
      fontFamily: "{fonts.body}",
    },
    label: { fontWeight: "medium" },
    controlWrap: { paddingInline: 0 },
    control: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
    },
    track: {
      borderRadius: "999px",
      bg: "highlight",
      _forcedColors: { border: "1px solid CanvasText" },
    },
    range: {
      borderRadius: "999px",
      bg: "primary",
      _forcedColors: {
        backgroundColor: "Highlight",
        forcedColorAdjust: "none",
      },
    },
    thumb: {
      boxSizing: "border-box",
      width: "var(--rd-slider-thumb)",
      height: "var(--rd-slider-thumb)",
      border: "1px solid {colors.primary}",
      shadow: "small",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      borderRadius: "50%",
      bg: "{colors.white}",
      cursor: "grab",
      _dragging: { cursor: "grabbing" },
      _disabled: { cursor: "not-allowed" },
      _hover: {
        boxShadow: "0 0 0 4px {colors.ringHalf}, {shadows.small}",
      },
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 4px {colors.ringHalf}, {shadows.small}",
        _forcedColors: {
          outline: "2px solid Highlight",
          boxShadow: "none",
        },
      },
      _forcedColors: { borderColor: "ButtonText" },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          "--rd-slider-thumb": "{sizes.indicator.sm}",
          "--rd-slider-track": "4px",
        },
        label: { fontSize: "sm" },
      },
      md: {
        root: {
          "--rd-slider-thumb": "{sizes.indicator.md}",
          "--rd-slider-track": "6px",
        },
        label: { fontSize: "md" },
      },
      lg: {
        root: {
          "--rd-slider-thumb": "{sizes.indicator.lg}",
          "--rd-slider-track": "6px",
        },
        label: { fontSize: "lg" },
      },
    },
    orientation: {
      horizontal: {
        control: { minHeight: "32px", width: "100%" },
        track: { height: "var(--rd-slider-track)", width: "100%" },
        range: { height: "var(--rd-slider-track)" },
        thumb: {
          insetBlockStart: "calc(50% - var(--rd-slider-thumb) / 2)",
        },
      },
      vertical: {
        controlWrap: {
          paddingInline: 0,
          paddingBlock: 0,
        },
        control: { height: "176px", width: "32px" },
        track: { width: "var(--rd-slider-track)", height: "100%" },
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
  defaultVariants: { size: "md", orientation: "horizontal" },
} satisfies Recipe
