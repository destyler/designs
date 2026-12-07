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
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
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
        _hover: {
          "&::before": {
            bg: "primaryLight5",
          },
        },
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      _dragging: {
        "&::before": {
          bg: "primary",
        },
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
          "&::before": {
            inlineSize: "1px",
            blockSize: "100%",
          },
          marginInline: "-11.5px",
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
            blockSize: "1px",
            inlineSize: "100%",
          },
          marginBlock: "-11.5px",
        },
      },
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
} satisfies Recipe
