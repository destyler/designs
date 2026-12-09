import type { Recipe } from "@destyler-ui/system"
import { glyph } from "../../shared/glyph"

export const collapseRecipe = {
  slots: [
    "root",
    "item",
    "itemTrigger",
    "itemIndicator",
    "itemContent",
    "heading",
  ],
  base: {
    root: {
      minWidth: 0,
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    item: {
      borderBottom: "1px solid {colors.hairline}",
      "&:last-child": { borderBottom: 0 },
    },
    heading: { margin: 0 },
    itemTrigger: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      minHeight: "{sizes.control.md}",
      border: "1px solid transparent",
      borderRadius: "{radii.lg}",
      boxShadow: "none",
      backgroundColor: "transparent",
      color: "{colors.foreground}",
      paddingInline: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _disabled: { opacity: "{opacity.disabled}", cursor: "not-allowed" },
      width: "100%",
      gap: "normal",
      padding: "10px 0",
      transitionProperty: "all",
      transitionDuration: "150ms",
      lineHeight: "20px",
      fontWeight: "{fontWeights.medium}",
      textAlign: "start",
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          backgroundColor: "{colors.highlight}",
        },
        "&:not([data-disabled],:disabled):hover": {
          textDecoration: "underline",
          backgroundColor: "transparent",
        },
      },
    },
    itemIndicator: {
      flexShrink: 0,
      "&[data-state=open]": { transform: "rotate(180deg)" },
      color: "secondary",
      width: "16px",
      height: "16px",
      fontSize: 0,
      display: "grid",
      placeItems: "center",
      lineHeight: 0,
      "&::after": { ...glyph("m6 9 6 6 6-6") },
    },
    itemContent: {
      padding: "0 0 10px",
      overflowWrap: "anywhere",
      overflow: "hidden",
      "&[data-state=open]": {
        animation: "rd-shadcn-accordion-down 200ms ease-out",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-shadcn-accordion-up 200ms ease-out",
        _reducedMotion: { animation: "none" },
      },
    },
  },
  variants: {
    size: {
      sm: {
        itemTrigger: {
          minHeight: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
        itemContent: { fontSize: "{fontSizes.sm}" },
      },
      md: {
        itemTrigger: { fontSize: "{fontSizes.md}" },
        itemContent: { fontSize: "{fontSizes.md}" },
      },
      lg: {
        itemTrigger: {
          minHeight: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
        itemContent: { fontSize: "{fontSizes.lg}" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
