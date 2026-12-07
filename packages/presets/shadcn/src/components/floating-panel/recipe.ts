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
import { primaryButton } from "../../shared/button.js"

export const floatingPanelRecipe = {
  slots: [
    "trigger",
    "positioner",
    "content",
    "header",
    "dragTrigger",
    "title",
    "closeTrigger",
    "body",
    "hint",
  ],
  base: {
    trigger: primaryButton,
    positioner: { position: "fixed !important", zIndex: "{zIndex.overlay}" },
    content: {
      ...panel,
      position: "relative !important",
      maxInlineSize: "calc(100vw - 16px)",
      maxBlockSize: "calc(100dvh - 16px)",
      overflow: "auto",
      overscrollBehavior: "contain",
      _focusVisible: { ...focus, outlineOffset: "-2px" },
    },
    header: { display: "flex", alignItems: "start", gap: "{spacing.sm}" },
    dragTrigger: { flex: 1, minInlineSize: 0 },
    title: {
      margin: 0,
      paddingBlock: "{spacing.xs}",
      fontSize: "{fontSizes.lg}",
      fontWeight: "{fontWeights.semibold}",
    },
    closeTrigger: button,
    body: { minInlineSize: 0, overflowWrap: "anywhere" },
    hint: { ...muted, marginBlock: "{spacing.xs} {spacing.sm}" },
  },
  variants: {
    size: {
      sm: {
        trigger: height("sm"),
        closeTrigger: height("sm"),
        content: sizing("sm"),
      },
      md: {
        trigger: height("md"),
        closeTrigger: height("md"),
        content: sizing("md"),
      },
      lg: {
        trigger: height("lg"),
        closeTrigger: height("lg"),
        content: sizing("lg"),
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
