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
      color: "{colors.hairline}",
      background: "transparent",
      "&::before": {
        content: '""',
        background: "currentColor",
        _forcedColors: { background: "ButtonText", forcedColorAdjust: "none" },
      },
      "&::after": {
        content: '""',
        position: "absolute",
        width: "4px",
        height: "24px",
        borderRadius: "{radii.lg}",
        backgroundColor: "{colors.hairline}",
        _forcedColors: { backgroundColor: "ButtonText" },
      },
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        "&:not([data-rd-pointer-focus])::before": {
          boxShadow: "0 0 0 1px {colors.ring}",
          _forcedColors: { outline: "1px solid Highlight", boxShadow: "none" },
        },
      },
      "&[data-disabled]": { cursor: "default !important" },
      zIndex: 1,
      outline: "none",
      "&:focus-visible:not([data-disabled])": { color: "{colors.hairline}" },
      "@media (hover: hover)": {
        "&:hover:not([data-disabled])": { color: "{colors.hairline}" },
      },
    },
  },
  variants: {
    orientation: {
      horizontal: {
        root: {
          '& [data-scope="splitter"][data-part="root"]': {
            minBlockSize: "calc(8rem - 2px)",
          },
        },
        resizeTrigger: {
          inlineSize: "24px",
          "&::before": { inlineSize: "1px", blockSize: "100%" },
          marginInline: "-11.5px",
        },
      },
      vertical: {
        root: { blockSize: "16rem" },
        resizeTrigger: {
          blockSize: "24px",
          "&::after": { width: "24px", height: "4px" },
          "&::before": { blockSize: "1px", inlineSize: "100%" },
          marginBlock: "-11.5px",
        },
      },
    },
  },
  defaultVariants: { orientation: "horizontal" },
} satisfies Recipe
