import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: radio.scss, radio-group.scss. */
export const radioGroupRecipe = {
  slots: ["root", "label", "items", "item", "itemControl", "itemText"],
  base: {
    root: {
      display: "grid",
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: {
      lineHeight: "24px",
      fontSize: "md",
      fontWeight: "normal",
      color: "text",
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "disabledText",
      },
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
      gap: "8px",
      minWidth: 0,
      cursor: "pointer",
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
      },
      color: "text",
      fontWeight: "medium",
      _radioFocus: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      "&:has([data-part=item-control][data-state=checked]) [data-part=item-text]":
        {
          color: "primary",
        },
    },
    itemControl: {
      boxSizing: "border-box",
      display: "grid",
      placeItems: "center",
      flex: "none",
      border: "1px solid {colors.input}",
      bg: "controlSurface",
      color: "onPrimary",
      boxShadow: "none",
      outline: "none",
      transition: "border-color 250ms,background-color 250ms",
      _reducedMotion: { transition: "none" },
      "@media (hover: hover)": {
        _hover: {
          borderColor: "primary",
        },
      },
      _checked: {
        bg: "primary",
        borderColor: "primary",
        "&::after": {
          content: '""',
          display: "block",
          width: "4px",
          height: "4px",
          borderRadius: "100%",
          bg: "white",
        },
      },
      _disabled: {
        bg: "disabledBg",
        borderColor: "input",
        color: "placeholder",
      },
      _forcedColors: {
        borderColor: "CanvasText",
        _checked: {
          bg: "Highlight",
          color: "HighlightText",
        },
      },
      borderRadius: "100%",
      position: "relative",
    },
    itemText: {
      overflowWrap: "anywhere",
      lineHeight: 1,
    },
  },
  variants: {
    size: {
      sm: {
        item: {
          minH: "{sizes.control.sm}",
        },
        itemControl: {
          w: "{sizes.indicator.sm}",
          h: "{sizes.indicator.sm}",
          width: "{sizes.indicator.sm}",
          height: "{sizes.indicator.sm}",
        },
        itemText: {
          fontSize: "sm",
        },
      },
      md: {
        item: {
          minH: "{sizes.control.md}",
        },
        itemControl: {
          w: "{sizes.indicator.md}",
          h: "{sizes.indicator.md}",
          width: "{sizes.indicator.md}",
          height: "{sizes.indicator.md}",
        },
        itemText: {
          fontSize: "md",
        },
      },
      lg: {
        item: {
          minH: "{sizes.control.lg}",
        },
        itemControl: {
          w: "{sizes.indicator.lg}",
          h: "{sizes.indicator.lg}",
          width: "{sizes.indicator.lg}",
          height: "{sizes.indicator.lg}",
        },
        itemText: {
          fontSize: "lg",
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
