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

export const tourRecipe = {
  slots: [
    "trigger",
    "header",
    "actions",
    "content",
    "progress",
    "closeTrigger",
    "title",
    "description",
    "backTrigger",
    "nextTrigger",
  ],
  base: {
    trigger: button,
    header: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "{spacing.md}",
      justifyContent: "space-between",
    },
    actions: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "{spacing.md}",
      justifyContent: "flex-end",
      marginBlockStart: "calc({spacing.md} * 2)",
    },
    content: {
      ...panel,
      position: "fixed",
      inset: 0,
      margin: "auto",
      blockSize: "fit-content",
      maxBlockSize: "calc(100% - 2rem)",
      overflow: "auto",
      "&::backdrop": { background: "{colors.backdrop}" },
    },
    progress: muted,
    closeTrigger: button,
    title: {
      margin: "{spacing.md} 0 {spacing.xs}",
      fontSize: "1.25rem",
      lineHeight: 1.3,
      fontWeight: "{fontWeights.semibold}",
    },
    description: {
      margin: 0,
      color: "{colors.secondary}",
      lineHeight: "{lineHeights.normal}",
    },
    backTrigger: button,
    nextTrigger: primaryButton,
  },
  variants: {
    size: {
      sm: {
        trigger: height("sm"),
        closeTrigger: height("sm"),
        backTrigger: height("sm"),
        nextTrigger: height("sm"),
        content: {
          ...sizing("sm"),
          inlineSize: "min(22rem, calc(100% - 2rem))",
        },
      },
      md: {
        trigger: height("md"),
        closeTrigger: height("md"),
        backTrigger: height("md"),
        nextTrigger: height("md"),
        content: {
          ...sizing("md"),
          inlineSize: "min(28rem, calc(100% - 2rem))",
        },
      },
      lg: {
        trigger: height("lg"),
        closeTrigger: height("lg"),
        backTrigger: height("lg"),
        nextTrigger: height("lg"),
        content: {
          ...sizing("lg"),
          inlineSize: "min(34rem, calc(100% - 2rem))",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
