import type { Recipe } from "@destyler-ui/system"
import { focus, panel, sizing } from "../../shared/overlay.js"

export const hoverCardRecipe = {
  slots: ["root", "trigger", "positioner", "content", "title", "description"],
  base: {
    root: { display: "inline-block", maxInlineSize: "100%" },
    trigger: {
      color: "{colors.primary}",
      textDecoration: "underline",
      textUnderlineOffset: ".16em",
      _focusVisible: focus,
    },
    positioner: { display: "block", zIndex: "{zIndex.modal}" },
    content: {
      ...panel,
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,center)",
      outline: "none",
      _open: { animation: "rd-shadcn-enter 150ms ease-out" },
      _reducedMotion: { animation: "none" },
      gap: "{spacing.xs}",
      maxInlineSize: "100%",
      lineHeight: "{lineHeights.normal}",
      "&:not([hidden])": { display: "grid" },
    },
    title: { fontWeight: "{fontWeights.semibold}" },
    description: { color: "{colors.secondary}" },
  },
  variants: {
    size: {
      sm: {
        content: {
          ...sizing("sm"),
          inlineSize: "min(15rem, calc(100vw - 24px))",
        },
      },
      md: {
        content: {
          ...sizing("md"),
          inlineSize: "min(16rem, calc(100vw - 24px))",
          padding: "16px",
        },
      },
      lg: {
        content: {
          ...sizing("lg"),
          inlineSize: "min(22rem, calc(100vw - 24px))",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
