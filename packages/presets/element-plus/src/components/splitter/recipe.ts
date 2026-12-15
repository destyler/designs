import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: splitter.scss, splitter-panel.scss. */
export const splitterRecipe = {
  slots: ["root", "panel", "resizeTrigger"],
  base: {
    root: {
      display: "flex",
      width: "100%",
      minInlineSize: 0,
      fontFamily: "{fonts.body}",
      overflow: "hidden",
      color: "foreground",
      bg: "surface",
    },
    panel: {
      boxSizing: "border-box",
      minBlockSize: 0,
      minInlineSize: 0,
      overflow: "auto !important",
      scrollbarWidth: "thin",
    },
    resizeTrigger: {
      appearance: "none",
      position: "relative",
      display: "grid",
      placeItems: "center",
      padding: 0,
      border: 0,
      bg: "transparent",
      boxShadow: "none",
      outline: "none",
      "&::before": {
        content: '""',
        bg: "hairline",
      },
      "&::after": {
        content: '""',
        position: "absolute",
        width: "4px",
        height: "24px",
      },
      "&[data-disabled]": {
        cursor: "default !important",
      },
      zIndex: 1,
      "@media (hover: hover)": {
        "&:hover:not([data-disabled])": {
          "&::before": {
            bg: "primaryLight5",
          },
        },
      },
      "&:focus-visible:not([data-rd-pointer-focus])": {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      "&:active:not([data-disabled])": {
        "&::before": { bg: "primaryHover" },
      },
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
          "&::before": {
            inlineSize: "2px",
            blockSize: "100%",
          },
          marginInline: "-11px",
        },
      },
      vertical: {
        root: {
          blockSize: "16rem",
        },
        resizeTrigger: {
          blockSize: "24px",
          "&::after": {
            width: "24px",
            height: "4px",
          },
          "&::before": {
            blockSize: "2px",
            inlineSize: "100%",
          },
          marginBlock: "-11px",
        },
      },
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
} satisfies Recipe
