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
      bg: "mutedSurface",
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
    valueText: { display: "none" },
    thumb: {
      boxSizing: "border-box",
      width: "var(--rd-slider-thumb)",
      height: "var(--rd-slider-thumb)",
      border: "1px solid {colors.ring}",
      shadow: "small",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      borderRadius: "50%",
      bg: "{colors.white}",
      cursor: "grab",
      _dragging: { cursor: "grabbing" },
      _disabled: { cursor: "not-allowed" },
      _focusVisible: {
        outline: "2px solid transparent",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _forcedColors: { borderColor: "ButtonText" },
      boxShadow: "none",
      "@media (hover: hover)": {
        _hover: { boxShadow: "0 0 0 3px {colors.ringHalf}" },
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
        label: { fontSize: "sm" },
      },
      md: {
        root: {
          "--rd-slider-thumb": "{sizes.sliderThumb.md}",
          "--rd-slider-track": "{sizes.sliderTrack.md}",
        },
        label: { fontSize: "md" },
      },
      lg: {
        root: {
          "--rd-slider-thumb": "{sizes.sliderThumb.lg}",
          "--rd-slider-track": "{sizes.sliderTrack.lg}",
        },
        label: { fontSize: "lg" },
      },
    },
    orientation: {
      horizontal: {
        control: { minHeight: "var(--rd-slider-track)", width: "100%" },
        track: { height: "var(--rd-slider-track)", width: "100%" },
        range: { height: "var(--rd-slider-track)" },
        thumb: { insetBlockStart: "calc(50% - var(--rd-slider-thumb) / 2)" },
      },
      vertical: {
        controlWrap: { paddingInline: 0, paddingBlock: 0 },
        control: { height: "176px", width: "32px" },
        track: { width: "var(--rd-slider-track)", height: "100%" },
        range: {
          width: "var(--rd-slider-track)",
          insetInlineStart: "calc(50% - var(--rd-slider-track) / 2)",
        },
        thumb: { insetInlineStart: "calc(50% - var(--rd-slider-thumb) / 2)" },
      },
    },
  },
  defaultVariants: { size: "md", orientation: "horizontal" },
} satisfies Recipe
