import type { Recipe } from "@destyler-ui/system"

export const breadcrumbsRecipe = {
  slots: ["root", "list", "item", "separator", "link"],
  base: {
    root: {
      minInlineSize: "0",
      fontFamily: "{fonts.body}",
      color: "{colors.secondary}",
    },
    list: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      listStyle: "none",
      m: "0",
      p: "0",
      gap: "6px",
      "@media (min-width: 640px)": {
        gap: "6px",
      },
    },
    item: {
      display: "inline-flex",
      minInlineSize: "0",
      alignItems: "center",
      gap: "4px",
    },
    link: {
      overflowWrap: "anywhere",
      textDecoration: "none",
      color: "{colors.link}",
      textUnderlineOffset: "3px",
      transitionProperty: "color",
      transitionDuration: "150ms",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&[data-current=page], &[aria-current=page]": {
        color: "{colors.foreground}",
        fontWeight: "{fontWeights.normal}",
        textDecoration: "none",
      },
      "@media (hover: hover)": {
        "&:hover": {
          color: "{colors.foreground}",
        },
      },
    },
    separator: {
      color: "{colors.secondary}",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
