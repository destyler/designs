import type { Recipe } from "@destyler-ui/system"
import { panel, height } from "../../shared/overlay.js"
import { outlineButton } from "../../shared/button.js"

export const tooltipRecipe = {
  slots: ["root", "trigger", "positioner", "content"],
  base: {
    root: { display: "inline-block" },
    trigger: outlineButton,
    positioner: { zIndex: "{zIndex.modal}" },
    content: {
      ...panel,
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,center)",
      outline: "none",
      _open: { animation: "rd-shadcn-enter 150ms ease-out" },
      _reducedMotion: { animation: "none" },
      background: "{colors.foreground}",
      color: "{colors.surface}",
      border: 0,
      boxShadow: "none",
      lineHeight: "16px",
      width: "fit-content",
      textWrap: "balance",
      borderRadius: "{radii.md}",
    },
  },
  variants: {
    size: {
      sm: {
        trigger: height("sm"),
        content: {
          fontSize: "{fontSizes.sm}",
          padding: "4px 8px",
          maxInlineSize:
            "min(16rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
      md: {
        trigger: height("md"),
        content: {
          fontSize: "{fontSizes.sm}",
          padding: "6px 12px",
          maxInlineSize:
            "min(20rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
      lg: {
        trigger: height("lg"),
        content: {
          fontSize: "{fontSizes.md}",
          padding: "8px 16px",
          maxInlineSize:
            "min(24rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
