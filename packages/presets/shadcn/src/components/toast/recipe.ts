import type { Recipe } from "@destyler-ui/system"
import { focus, panel, muted, height, sizing } from "../../shared/overlay.js"

export const toastRecipe = {
  slots: ["root", "title", "description", "closeTrigger", "region", "body"],
  base: {
    region: { zIndex: "{zIndex.toast} !important" },
    root: {
      ...panel,
      borderRadius: "{radii.lg}",
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr) auto",
      alignItems: "start",
      gap: "{spacing.md}",
      inlineSize: "100%",
      transform: "translate(var(--x,0px), var(--y,0px))",
      opacity: "var(--opacity,1)",
      zIndex: "var(--z-index,1)",
      "&[data-type=success]": {
        borderInlineStart: "3px solid {colors.primary}",
      },
      "&[data-state=closed]": { visibility: "hidden" },
    },
    title: { fontWeight: "{fontWeights.semibold}", overflowWrap: "anywhere" },
    description: { ...muted, overflowWrap: "anywhere" },
    closeTrigger: {
      boxSizing: "border-box",
      minInlineSize: "32px",
      padding: "{spacing.xs}",
      border: 0,
      borderRadius: "{radii.sm}",
      background: "transparent",
      color: "inherit",
      cursor: "pointer",
      _focusVisible: focus,
    },
    body: { minInlineSize: 0, overflowWrap: "anywhere" },
  },
  variants: {
    size: {
      sm: {
        region: { inlineSize: "min(18rem, calc(100vw - 2rem))" },
        root: sizing("sm"),
        closeTrigger: height("sm"),
      },
      md: {
        region: { inlineSize: "min(22rem, calc(100vw - 2rem))" },
        root: sizing("md"),
        closeTrigger: height("md"),
      },
      lg: {
        region: { inlineSize: "min(26rem, calc(100vw - 2rem))" },
        root: sizing("lg"),
        closeTrigger: height("lg"),
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
