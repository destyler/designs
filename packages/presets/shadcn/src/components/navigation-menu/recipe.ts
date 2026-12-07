import type { Recipe, Style } from "@destyler-ui/system"
import {
  foreground,
  surface,
  border,
  radius,
  focus,
  disabled,
  button,
} from "../../shared/collection.js"
const navigationAction: Style = {
  ...button,
  justifyContent: "flex-start",
  maxInlineSize: "100%",
  border: 0,
  backgroundColor: "transparent",
  textDecoration: "none",
  lineHeight: "{lineHeights.tight}",
  textAlign: "start",
  "&:not(:disabled):hover": { backgroundColor: "{colors.highlight}" },
  "&[aria-expanded=true]": { backgroundColor: "{colors.highlight}" },
  "&[aria-current=page]": {
    backgroundColor: "{colors.highlight}",
    fontWeight: "{fontWeights.semibold}",
    textDecoration: "underline",
    textUnderlineOffset: "0.2em",
  },
}

const navigationList: Style = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-start",
  gap: "{spacing.2}",
  listStyle: "none",
  padding: 0,
  margin: 0,
}

export const navigationMenuRecipe = {
  slots: ["root", "list", "item", "trigger", "content", "panelLinks", "link"],
  base: {
    root: { minInlineSize: 0, color: foreground, fontFamily: "{fonts.body}" },
    list: {
      ...navigationList,
      alignItems: "center",
      justifyContent: "center",
      gap: "4px",
    },
    item: { position: "relative", minInlineSize: 0, maxInlineSize: "100%" },
    trigger: navigationAction,
    link: navigationAction,
    content: {
      border,
      borderRadius: radius,
      padding: "{spacing.1}",
      marginBlockStart: "{spacing.1}",
      backgroundColor: surface,
      color: foreground,
    },
    panelLinks: {
      ...navigationList,
      flexDirection: "column",
      alignItems: "stretch",
      gap: "2px",
      "& a": { display: "flex" },
    },
  },
  variants: {
    size: {
      sm: {
        root: { fontSize: "{fontSizes.sm}" },
        trigger: { minHeight: "{sizes.control.sm}" },
        link: { minHeight: "{sizes.control.sm}" },
      },
      md: { root: { fontSize: "{fontSizes.md}" } },
      lg: {
        root: { fontSize: "{fontSizes.lg}" },
        trigger: { minHeight: "{sizes.control.lg}" },
        link: { minHeight: "{sizes.control.lg}" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
