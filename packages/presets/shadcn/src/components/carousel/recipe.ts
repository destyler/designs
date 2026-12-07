import type { Recipe, Style, SlotStyles } from "@destyler-ui/system"
import { focusRing } from "../../shared/layout.js"
const carouselButton: Style = {
  boxSizing: "border-box",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: "32px",
  paddingInline: "{spacing.2}",
  border: "1px solid {colors.hairline}",
  borderRadius: "50%",
  boxShadow: "{shadows.control}",
  backgroundColor: "{colors.surface}",
  color: "foreground",
  fontWeight: "medium",
  cursor: "pointer",
  "&:not([aria-disabled=true]):hover": { bg: "highlight" },
  _focusVisible: focusRing,
  "&[aria-disabled=true]": { opacity: "disabled", cursor: "not-allowed" },
}

function carouselSize(size: "sm" | "md" | "lg"): SlotStyles {
  const control = { minH: "control." + size, fontSize: size }
  return {
    item: { p: size },
    prevTrigger: control,
    nextTrigger: control,
    indicator: control,
  }
}

export const carouselRecipe = {
  slots: [
    "root",
    "itemGroup",
    "item",
    "control",
    "prevTrigger",
    "indicatorGroup",
    "indicator",
    "nextTrigger",
    "status",
  ],
  base: {
    root: {
      position: "relative",
      minInlineSize: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    itemGroup: {},
    item: { minInlineSize: 0, overflowWrap: "anywhere" },
    control: {
      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "xs",
      marginBlockStart: "{spacing.2}",
    },
    prevTrigger: carouselButton,
    indicatorGroup: {
      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "xs",
      "&[data-rd-dots=false]": { display: "none" },
    },
    indicator: {
      ...carouselButton,
      "&[aria-current=true]": {
        bg: "primary",
        color: "onPrimary",
        borderColor: "primary",
      },
    },
    nextTrigger: carouselButton,
    status: { margin: "{spacing.2} 0 0", textStyle: "helper" },
  },
  variants: {
    size: {
      sm: carouselSize("sm"),
      md: {
        ...carouselSize("md"),
        prevTrigger: {
          width: "32px",
          height: "32px",
          minHeight: "32px",
          paddingInline: 0,
        },
        nextTrigger: {
          width: "32px",
          height: "32px",
          minHeight: "32px",
          paddingInline: 0,
        },
      },
      lg: carouselSize("lg"),
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
