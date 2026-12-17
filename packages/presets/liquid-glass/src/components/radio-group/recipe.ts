import type { Recipe } from "@destyler-ui/system"

export const radioGroupRecipe = {
  slots: ["root", "label", "items", "item", "itemControl", "itemText"],
  base: {
    root: {
      display: "grid",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
    },
    label: {
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1",
    },
    items: {
      display: "flex",
      flexWrap: "wrap",
      gap: "8px",
    },
    item: {
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      gap: "{spacing.sm}",
      minW: "0",
      cursor: "pointer",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      '&:has(input:focus-visible) [data-part="item-control"]': {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
    },
    itemControl: {
      boxSizing: "border-box",
      display: "grid",
      placeItems: "center",
      flex: "none",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.sm}",
      bg: "{colors.controlSurface}",
      shadow: "{shadows.control}",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      outline: "none",
      color: "{colors.primary}",
      boxShadow: "{shadows.glassControl}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      '&[data-state="checked"]::before': {
        content: '""',
        w: "50%",
        h: "50%",
        rounded: "50%",
        bg: "{colors.onPrimary}",
        _forcedColors: {
          bg: "Highlight",
          forcedColorAdjust: "none",
        },
      },
      '&[data-state="checked"]': {
        bg: "{colors.primary}",
        borderColor: "{colors.primary}",
        color: "{colors.onPrimary}",
      },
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
    itemText: {
      overflowWrap: "anywhere",
      lineHeight: "1",
    },
  },
  variants: {
    size: {
      sm: {
        item: {
          minH: "0",
        },
        itemControl: {
          w: "{sizes.indicator.sm}",
          h: "{sizes.indicator.sm}",
        },
        itemText: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        item: {
          minH: "0",
        },
        itemControl: {
          w: "{sizes.indicator.md}",
          h: "{sizes.indicator.md}",
        },
        itemText: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        item: {
          minH: "0",
        },
        itemControl: {
          w: "{sizes.indicator.lg}",
          h: "{sizes.indicator.lg}",
        },
        itemText: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
    orientation: {
      horizontal: {
        items: {
          flexDirection: "row",
          alignItems: "center",
        },
      },
      vertical: {
        items: {
          flexDirection: "column",
          alignItems: "flex-start",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    orientation: "vertical",
  },
} satisfies Recipe
