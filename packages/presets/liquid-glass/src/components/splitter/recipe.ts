import type { Recipe } from "@destyler-ui/system"

export const splitterRecipe = {
  slots: ["root", "panel", "resizeTrigger"],
  base: {
    root: {
      display: "flex",
      w: "100%",
      minInlineSize: "0",
      fontFamily: "{fonts.body}",
      border: "1px solid {colors.hairline}",
      rounded: "{radii.lg}",
      overflow: "hidden",
      bg: "{colors.surface}",
      color: "{colors.foreground}",
    },
    panel: {
      boxSizing: "border-box",
      minBlockSize: "0",
      minInlineSize: "0",
      overflow: "auto !important",
      p: "{spacing.4}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
    resizeTrigger: {
      appearance: "none",
      position: "relative",
      display: "grid",
      placeItems: "center",
      p: "0",
      border: "0",
      rounded: "0",
      color: "{colors.hairline}",
      background: "transparent",
      zIndex: "1",
      outline: "none",
      bg: "{colors.glassWell}",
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
        w: "4px",
        h: "24px",
        rounded: "{radii.lg}",
        bg: "{colors.hairline}",
        _forcedColors: {
          bg: "ButtonText",
        },
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
      },
      "&:focus-visible:not([data-rd-pointer-focus])::before": {
        shadow: "0 0 0 1px {colors.ring}",
        _forcedColors: {
          outline: "1px solid Highlight",
          shadow: "none",
        },
      },
      _forcedColors: {
        "&:focus-visible": {
          outlineColor: "Highlight",
        },
      },
      "&[data-disabled]": {
        cursor: "default !important",
      },
      "&:focus-visible:not([data-disabled])": {
        color: "{colors.hairline}",
      },
      "@media (hover: hover)": {
        "&:hover:not([data-disabled])": {
          color: "{colors.hairline}",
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
          mx: "-11.5px",
          "&::before": {
            inlineSize: "1px",
            blockSize: "100%",
          },
        },
      },
      vertical: {
        root: {
          blockSize: "16rem",
        },
        resizeTrigger: {
          blockSize: "24px",
          my: "-11.5px",
          "&::after": {
            w: "24px",
            h: "4px",
          },
          "&::before": {
            blockSize: "1px",
            inlineSize: "100%",
          },
        },
      },
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
} satisfies Recipe
