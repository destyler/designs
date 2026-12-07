import type { Recipe } from "@destyler-ui/system"

export const radioGroupRecipe = {
  slots: ["root", "label", "items", "item", "itemControl", "itemText"],
  base: {
    root: {
      display: "grid",
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: { fontWeight: "semibold" },
    items: { display: "flex", flexWrap: "wrap", gap: "{spacing.3}" },
    item: {
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      gap: "sm",
      minWidth: 0,
      cursor: "pointer",
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
      _radioFocus: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          boxShadow: "none",
        },
      },
    },
    itemControl: {
      boxSizing: "border-box",
      display: "grid",
      placeItems: "center",
      flex: "none",
      border: "1px solid {colors.input}",
      borderRadius: "50%",
      bg: "controlSurface",
      shadow: "control",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      outline: "none",
      color: "primary",
      _checkedDot: {
        content: '""',
        width: "50%",
        height: "50%",
        borderRadius: "50%",
        bg: "primary",
        _forcedColors: {
          backgroundColor: "Highlight",
          forcedColorAdjust: "none",
        },
      },
    },
    itemText: { overflowWrap: "anywhere" },
  },
  variants: {
    size: {
      sm: {
        item: { minH: "checkRow.sm" },
        itemControl: { w: "indicator.sm", h: "indicator.sm" },
        itemText: { fontSize: "sm" },
      },
      md: {
        item: { minH: "checkRow.md" },
        itemControl: { w: "indicator.md", h: "indicator.md" },
        itemText: { fontSize: "md" },
      },
      lg: {
        item: { minH: "checkRow.lg" },
        itemControl: { w: "indicator.lg", h: "indicator.lg" },
        itemText: { fontSize: "lg" },
      },
    },
    orientation: {
      horizontal: {
        items: { flexDirection: "row", alignItems: "center" },
      },
      vertical: {
        items: { flexDirection: "column", alignItems: "flex-start" },
      },
    },
  },
  defaultVariants: { size: "md", orientation: "vertical" },
} satisfies Recipe
