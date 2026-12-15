import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: breadcrumb.scss, breadcrumb-item.scss. */
export const breadcrumbsRecipe = {
  slots: ["root", "list", "item", "separator", "link"],
  base: {
    root: {
      minInlineSize: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
      lineHeight: 1,
    },
    list: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      listStyle: "none",
      margin: 0,
      padding: 0,
      gap: 0,
    },
    item: {
      display: "inline-flex",
      minInlineSize: 0,
      alignItems: "center",
      gap: 0,
    },
    link: {
      transition: "color 200ms cubic-bezier(.645,.045,.355,1)",
      _reducedMotion: { transition: "none" },
      overflowWrap: "anywhere",
      color: "foreground",
      fontWeight: "bold",
      textDecoration: "none",
      "@media (hover: hover)": {
        _hover: {
          color: "primary",
        },
      },
      "&[data-current=page], &[aria-current=page]": {
        color: "text",
        fontWeight: "normal",
        cursor: "text",
        _hover: { color: "text" },
      },
    },
    separator: {
      color: "placeholder",
      fontWeight: "bold",
      margin: "0 9px",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "sm",
        },
      },
      md: {
        root: {
          fontSize: "md",
        },
      },
      lg: {
        root: {
          fontSize: "lg",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
