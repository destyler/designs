import type { Recipe, Style } from "@destyler-ui/system"
import {
  foreground,
  surface,
  primary,
  onPrimary,
  muted,
  border,
  radius,
  focus,
  disabled,
  selected,
  button,
} from "../../shared/collection.js"
const paginationItem: Style = {
  ...button,
  display: "inline-grid",
  placeItems: "center",
  minInlineSize: "{sizes.control.md}",
  paddingInline: "10px",
  "&[aria-current=page]": { ...selected, borderColor: primary },
}

export const paginationRecipe = {
  slots: ["root", "prevTrigger", "item", "ellipsis", "nextTrigger"],
  base: {
    root: {
      display: "flex",
      flexWrap: "wrap",
      width: "100%",
      marginInline: "auto",
      justifyContent: "center",
      alignItems: "center",
      gap: "{spacing.1}",
      color: foreground,
      fontFamily: "{fonts.body}",
    },
    prevTrigger: paginationItem,
    item: paginationItem,
    nextTrigger: paginationItem,
    ellipsis: {
      display: "inline-grid",
      placeItems: "center",
      minInlineSize: "{sizes.control.md}",
      minBlockSize: "{sizes.control.md}",
      paddingInline: "10px",
      color: muted,
    },
  },
  variants: {
    size: {
      sm: {
        root: { fontSize: "{fontSizes.sm}" },
        prevTrigger: {
          minHeight: "{sizes.control.sm}",
          minInlineSize: "{sizes.control.sm}",
        },
        nextTrigger: {
          minHeight: "{sizes.control.sm}",
          minInlineSize: "{sizes.control.sm}",
        },
        item: {
          minHeight: "{sizes.control.sm}",
          minInlineSize: "{sizes.control.sm}",
        },
        ellipsis: {
          minBlockSize: "{sizes.control.sm}",
          minInlineSize: "{sizes.control.sm}",
        },
      },
      md: { root: { fontSize: "{fontSizes.md}" } },
      lg: {
        root: { fontSize: "{fontSizes.lg}" },
        prevTrigger: {
          minHeight: "{sizes.control.lg}",
          minInlineSize: "{sizes.control.lg}",
        },
        nextTrigger: {
          minHeight: "{sizes.control.lg}",
          minInlineSize: "{sizes.control.lg}",
        },
        item: {
          minHeight: "{sizes.control.lg}",
          minInlineSize: "{sizes.control.lg}",
        },
        ellipsis: {
          minBlockSize: "{sizes.control.lg}",
          minInlineSize: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
