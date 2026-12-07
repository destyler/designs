import type { Recipe } from "@destyler-ui/system"
import { focus, disabled, button, height } from "../../shared/overlay.js"
import { primaryButton } from "../../shared/button.js"

export const timerRecipe = {
  slots: ["root", "area", "control", "actionTrigger", "resetTrigger"],
  base: {
    root: {
      display: "grid",
      justifyItems: "start",
      gap: "{spacing.md}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
    },
    area: {
      maxInlineSize: "100%",
      fontVariantNumeric: "tabular-nums",
      fontWeight: "{fontWeights.semibold}",
      overflowWrap: "anywhere",
    },
    control: { display: "flex", flexWrap: "wrap", gap: "{spacing.sm}" },
    actionTrigger: primaryButton,
    resetTrigger: button,
  },
  variants: {
    size: {
      sm: {
        area: { fontSize: "1rem" },
        actionTrigger: height("sm"),
        resetTrigger: height("sm"),
      },
      md: {
        area: { fontSize: "1.25rem" },
        actionTrigger: height("md"),
        resetTrigger: height("md"),
      },
      lg: {
        area: { fontSize: "1.5rem" },
        actionTrigger: height("lg"),
        resetTrigger: height("lg"),
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
