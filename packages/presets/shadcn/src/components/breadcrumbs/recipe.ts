import type { Recipe } from "@destyler-ui/system"

export const breadcrumbsRecipe = {
  slots: ["root", "list", "item", "separator", "link"],
  base: {
    root: { minInlineSize: 0, fontFamily: "{fonts.body}", color: "secondary" },
    list: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      listStyle: "none",
      margin: 0,
      padding: 0,
      gap: "6px",
      "@media (min-width: 640px)": { gap: "6px" },
    },
    item: {
      display: "inline-flex",
      minInlineSize: 0,
      alignItems: "center",
      gap: "4px",
    },
    link: {
      overflowWrap: "anywhere",
      textDecoration: "none",
      color: "secondary",
      textUnderlineOffset: "0.15em",
      transitionProperty: "color",
      transitionDuration: "150ms",
      _focusVisible: {
        outline: "1px solid {colors.ringHalf}",
        outlineOffset: "2px",
        _forcedColors: { outlineColor: "Highlight" },
      },
      "&[data-current=page], &[aria-current=page]": {
        color: "foreground",
        fontWeight: "normal",
        textDecoration: "none",
      },
      "@media (hover: hover)": { _hover: { color: "foreground" } },
    },
    separator: { color: "secondary" },
  },
  variants: {
    size: {
      sm: { root: { fontSize: "sm" } },
      md: { root: { fontSize: "md" } },
      lg: { root: { fontSize: "lg" } },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
