import type { Recipe } from "@destyler-ui/system"
import {
  focus,
  disabled,
  button,
  panel,
  muted,
  height,
  sizing,
} from "../../shared/overlay.js"
import { outlineButton } from "../../shared/button.js"

export const popoverRecipe = {
  slots: [
    "trigger",
    "positioner",
    "content",
    "title",
    "description",
    "closeTrigger",
    "body",
  ],
  base: {
    trigger: outlineButton,
    positioner: { zIndex: "{zIndex.modal}" },
    content: {
      ...panel,
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,center)",
      outline: "none",
      _open: { animation: "rd-shadcn-enter 150ms ease-out" },
      _reducedMotion: { animation: "none" },
      maxBlockSize: "min(26rem, var(--available-height, calc(100vh - 2rem)))",
      overflow: "auto",
    },
    title: { fontWeight: "{fontWeights.semibold}" },
    description: { ...muted, marginBlockStart: "{spacing.xs}" },
    closeTrigger: button,
    body: { marginBlock: "{spacing.sm}", minInlineSize: 0 },
  },
  variants: {
    size: {
      sm: {
        trigger: height("sm"),
        closeTrigger: height("sm"),
        content: {
          ...sizing("sm"),
          inlineSize:
            "min(16rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
      md: {
        trigger: height("md"),
        closeTrigger: height("md"),
        content: {
          ...sizing("md"),
          padding: "16px",
          inlineSize:
            "min(18rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
      lg: {
        trigger: height("lg"),
        closeTrigger: height("lg"),
        content: {
          ...sizing("lg"),
          inlineSize:
            "min(24rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
