import type { Recipe } from "@destyler-ui/system"
import {
  foreground,
  surface,
  border,
  radius,
  focus,
  disabled,
  button,
} from "../../shared/collection.js"

export const collapseRecipe = {
  slots: [
    "root",
    "item",
    "itemTrigger",
    "itemIndicator",
    "itemContent",
    "heading",
  ],
  base: {
    root: { minWidth: 0, color: foreground, fontFamily: "{fonts.body}" },
    item: { borderBottom: border, "&:last-child": { borderBottom: 0 } },
    heading: { margin: 0 },
    itemTrigger: {
      ...button,
      width: "100%",
      display: "flex",
      justifyContent: "space-between",
      gap: "{spacing.4}",
      alignItems: "flex-start",
      padding: "16px 0",
      border: 0,
      borderRadius: radius,
      boxShadow: "none",
      transitionProperty: "all",
      transitionDuration: "150ms",
      lineHeight: "20px",
      backgroundColor: "transparent",
      fontWeight: "{fontWeights.medium}",
      textAlign: "start",
      "&:not([data-disabled],:disabled):hover": {
        textDecoration: "underline",
        backgroundColor: "transparent",
      },
    },
    itemIndicator: {
      flexShrink: 0,
      "&[data-state=open]": { transform: "rotate(180deg)" },
    },
    itemContent: {
      padding: "{spacing.1} {spacing.1} {spacing.3}",
      overflowWrap: "anywhere",
    },
  },
  variants: {
    size: {
      sm: {
        itemTrigger: {
          minHeight: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
        itemContent: { fontSize: "{fontSizes.sm}" },
      },
      md: {
        itemTrigger: { fontSize: "{fontSizes.md}" },
        itemContent: { fontSize: "{fontSizes.md}" },
      },
      lg: {
        itemTrigger: {
          minHeight: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
        itemContent: { fontSize: "{fontSizes.lg}" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
