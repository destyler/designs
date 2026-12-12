import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: radio.scss, radio-group.scss. */
export const radioGroupRecipe = {
  slots: ["root", "label", "items", "item", "itemControl", "itemText"],
  base: {
    root: {
      gridTemplateColumns: "minmax(0,1fr)",
      display: "grid",
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: {
      overflowWrap: "anywhere",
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
      gap: 0,
    },
    item: {
      maxInlineSize: "100%",
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      minWidth: 0,
      cursor: "pointer",
      userSelect: "none",
      _disabled: { cursor: "not-allowed" },
      color: "text",
      fontWeight: "medium",
      _radioFocus: {
        outline: "2px solid {colors.primary}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    itemControl: {
      boxSizing: "border-box",
      display: "inline-block",
      flex: "none",
      border: "1px solid {colors.input}",
      borderRadius: "100%",
      position: "relative",
      bg: "controlSurface",
      color: "onPrimary",
      boxShadow: "none",
      outline: "none",
      transition: "all 300ms",
      _reducedMotion: { transition: "none" },
      "&::after": {
        content: '""',
        position: "absolute",
        left: "50%",
        top: "50%",
        width: "4px",
        height: "4px",
        borderRadius: "100%",
        bg: "currentColor",
        transform: "translate(-50%,-50%) scale(0)",
        transition: "transform 150ms ease-in",
        _reducedMotion: { transition: "none" },
      },
      "@media (hover: hover)": {
        "&:hover:not([data-disabled])": { borderColor: "primary" },
      },
      "&[data-focus]:not([data-disabled])": {
        borderColor: "primary",
      },
      _checked: {
        bg: "primary",
        borderColor: "primary",
        "&::after": { transform: "translate(-50%,-50%) scale(1)" },
      },
      _disabled: {
        bg: "disabledBg",
        borderColor: "disabledBorder",
        color: "placeholder",
        _checked: { bg: "disabledBg", borderColor: "disabledBorder" },
      },
      _forcedColors: {
        borderColor: "CanvasText",
        _checked: {
          bg: "Highlight",
          color: "HighlightText",
        },
      },
    },
    itemText: {
      overflowWrap: "anywhere",
      lineHeight: "normal",
      _checked: { color: "primary" },
      _disabled: {
        color: "placeholder",
        _checked: { color: "placeholder" },
      },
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
          fontSize: "md",
        },
      },
    },
    orientation: {
      horizontal: {
        items: {
          flexDirection: "row",
          alignItems: "center",
          columnGap: "30px",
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
