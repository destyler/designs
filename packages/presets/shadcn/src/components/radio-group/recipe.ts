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
    label: { fontWeight: "medium", lineHeight: 1 },
    items: { display: "flex", flexWrap: "wrap", gap: "8px" },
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
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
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
        bg: "onPrimary",
        _forcedColors: {
          backgroundColor: "Highlight",
          forcedColorAdjust: "none",
        },
      },
      boxShadow: "none",
      _checked: { bg: "primary", borderColor: "primary", color: "onPrimary" },
    },
    itemText: { overflowWrap: "anywhere", lineHeight: 1 },
  },
  variants: {
    size: {
      sm: {
        item: { minH: 0 },
        itemControl: { w: "indicator.sm", h: "indicator.sm" },
        itemText: { fontSize: "sm" },
      },
      md: {
        item: { minH: 0 },
        itemControl: { w: "indicator.md", h: "indicator.md" },
        itemText: { fontSize: "md" },
      },
      lg: {
        item: { minH: 0 },
        itemControl: { w: "indicator.lg", h: "indicator.lg" },
        itemText: { fontSize: "lg" },
      },
    },
    orientation: {
      horizontal: { items: { flexDirection: "row", alignItems: "center" } },
      vertical: {
        items: { flexDirection: "column", alignItems: "flex-start" },
      },
    },
  },
  defaultVariants: { size: "md", orientation: "vertical" },
} satisfies Recipe
