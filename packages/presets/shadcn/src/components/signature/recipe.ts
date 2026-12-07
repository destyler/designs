import type { Recipe } from "@destyler-ui/system"
import { focus, disabled, button, muted, height } from "../../shared/overlay.js"

export const signatureRecipe = {
  slots: [
    "root",
    "label",
    "hint",
    "control",
    "guide",
    "segment",
    "segmentPath",
    "actions",
    "status",
    "clearTrigger",
  ],
  base: {
    root: { display: "grid", gap: "{spacing.sm}", minInlineSize: 0 },
    label: {
      fontSize: "{fontSizes.md}",
      fontWeight: "{fontWeights.semibold}",
    },
    hint: { ...muted, margin: 0 },
    control: {
      position: "relative",
      boxSizing: "border-box",
      minInlineSize: 0,
      overflow: "hidden",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      background: "{colors.surface}",
      color: "{colors.foreground}",
      cursor: "crosshair",
      "&[data-disabled]": {
        cursor: "not-allowed",
        touchAction: "auto !important",
      },
    },
    guide: {
      position: "absolute",
      insetInline: "{spacing.md}",
      insetBlockEnd: "2rem",
      borderBlockEnd: "1px dashed {colors.outline}",
      pointerEvents: "none",
    },
    segment: { pointerEvents: "none" },
    segmentPath: { color: "{colors.foreground}" },
    actions: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "{spacing.sm}",
    },
    status: { ...muted, margin: 0 },
    clearTrigger: button,
  },
  variants: {
    size: {
      sm: {
        root: { inlineSize: "min(24rem, 100%)" },
        control: { blockSize: "9rem" },
        clearTrigger: height("sm"),
      },
      md: {
        root: { inlineSize: "min(32rem, 100%)" },
        control: { blockSize: "12rem" },
        clearTrigger: height("md"),
      },
      lg: {
        root: { inlineSize: "min(40rem, 100%)" },
        control: { blockSize: "15rem" },
        clearTrigger: height("lg"),
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
