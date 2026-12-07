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
  button,
} from "../../shared/collection.js"
const stepButton: Style = {
  ...button,
  borderColor: primary,
  backgroundColor: primary,
  color: onPrimary,
}

export const stepsRecipe = {
  slots: [
    "primitiveRoot",
    "prevTrigger",
    "nextTrigger",
    "root",
    "list",
    "description",
    "actions",
    "item",
    "status",
  ],
  base: {
    root: { minWidth: 0, color: foreground, fontFamily: "{fonts.body}" },
    primitiveRoot: { minWidth: 0 },
    list: {
      display: "grid",
      gap: "{spacing.2}",
      marginBlock: "0 {spacing.3}",
      paddingInlineStart: "1.75rem",
    },
    item: {
      padding: "{spacing.1} {spacing.2}",
      overflowWrap: "anywhere",
      "&[data-current]": {
        fontWeight: "{fontWeights.bold}",
        borderInlineStart: "2px solid {colors.primary}",
      },
      "&[data-complete]::marker": {
        color: primary,
        fontWeight: "{fontWeights.bold}",
      },
    },
    description: {
      margin: "{spacing.1} 0 0",
      color: muted,
      fontWeight: "{fontWeights.normal}",
      fontSize: "{fontSizes.sm}",
    },
    actions: { display: "flex", flexWrap: "wrap", gap: "{spacing.2}" },
    prevTrigger: stepButton,
    nextTrigger: stepButton,
    status: {
      color: foreground,
      fontWeight: "{fontWeights.medium}",
      "&:not(:empty)": { marginBlockStart: "{spacing.2}" },
    },
  },
  variants: {
    size: {
      sm: {
        root: { fontSize: "{fontSizes.sm}" },
        prevTrigger: { minHeight: "{sizes.control.sm}" },
        nextTrigger: { minHeight: "{sizes.control.sm}" },
      },
      md: { root: { fontSize: "{fontSizes.md}" } },
      lg: {
        root: { fontSize: "{fontSizes.lg}" },
        prevTrigger: { minHeight: "{sizes.control.lg}" },
        nextTrigger: { minHeight: "{sizes.control.lg}" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
