import type { Recipe } from "@destyler-ui/system"

export const splitterRecipe = {
  slots: ["root", "panel", "resizeTrigger"],
  base: {
    root: {
      display: "flex",
      width: "100%",
      minInlineSize: 0,
      fontFamily: "{fonts.body}",
      border: "1px solid {colors.hairline}",
      rounded: "lg",
      overflow: "hidden",
      bg: "surface",
      color: "foreground",
    },
    // The Kit sets overflow:hidden inline; this override preserves reachability of clipped pane content.
    panel: {
      boxSizing: "border-box",
      minBlockSize: 0,
      minInlineSize: 0,
      overflow: "auto !important",
      padding: "{spacing.4}",
    },
    resizeTrigger: {
      appearance: "none",
      position: "relative",
      display: "grid",
      placeItems: "center",
      padding: 0,
      border: 0,
      borderRadius: 0,
      color: "outline",
      background: "transparent",
      "&::before": {
        content: '""',
        background: "currentColor",
        _forcedColors: {
          background: "ButtonText",
          forcedColorAdjust: "none",
        },
      },
      "&::after": {
        content: '""',
        position: "absolute",
        width: "12px",
        height: "16px",
        border: "1px solid {colors.hairline}",
        borderRadius: "2px",
        backgroundColor: "{colors.surface}",
        backgroundImage:
          "radial-gradient({colors.secondary} 1px, transparent 1px)",
        backgroundSize: "3px 3px",
        _forcedColors: {
          borderColor: "ButtonText",
          backgroundColor: "Canvas",
        },
      },
      "&:is(:hover, :focus-visible):not([data-disabled])": {
        color: "primary",
      },
      _focusVisible: {
        outline: "2px solid {colors.primary}",
        outlineOffset: "-3px",
        _forcedColors: { outlineColor: "Highlight" },
      },
      "&[data-disabled]": { cursor: "default !important" },
    },
  },
  variants: {
    orientation: {
      horizontal: {
        root: {
          '& [data-scope="splitter"][data-part="root"]': {
            minBlockSize: "8rem",
          },
        },
        resizeTrigger: {
          inlineSize: "24px",
          "&::before": { inlineSize: "1px", blockSize: "100%" },
        },
      },
      vertical: {
        root: { blockSize: "16rem" },
        resizeTrigger: {
          blockSize: "24px",
          "&::after": { width: "16px", height: "12px" },
          "&::before": { blockSize: "1px", inlineSize: "100%" },
        },
      },
    },
  },
  defaultVariants: { orientation: "horizontal" },
} satisfies Recipe
