import type { Recipe } from "@destyler-ui/system"
import { glyph } from "../../shared/glyph"

export const checkboxRecipe = {
  slots: ["root", "control", "indicator", "label", "description", "error"],
  base: {
    root: {
      minWidth: 0,
      maxInlineSize: "100%",
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
      _disabled: { opacity: 0.5, cursor: "not-allowed" },
      _inputFocus: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      '&[data-invalid] [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        boxShadow: "0 0 0 3px {colors.invalidRing}",
        "&[data-state=checked]": { borderColor: "{colors.primary}" },
        _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
      },
      '&:has(input[aria-invalid=true]) [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        boxShadow: "0 0 0 3px {colors.invalidRing}",
        "&[data-state=checked]": { borderColor: "{colors.primary}" },
        _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
      },
      '&[data-invalid]:has(input:focus-visible) [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        boxShadow: "0 0 0 3px {colors.invalidRing}",
        "&[data-state=checked]": { borderColor: "{colors.primary}" },
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
    },
    control: {
      boxSizing: "border-box",
      display: "grid",
      placeItems: "center",
      flex: "none",
      border: "1px solid {colors.input}",
      rounded: "xs",
      shadow: "control",
      transitionProperty:
        "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
      transitionDuration: "150ms",
      outline: "none",
      bg: "controlSurface",
      color: "primary",
      _checked: {
        bg: "primary",
        color: "onPrimary",
        borderColor: "{colors.primary}",
      },
      boxShadow: "none",
    },
    label: {
      minWidth: 0,
      overflowWrap: "anywhere",
      fontWeight: "medium",
      lineHeight: 1,
      userSelect: "none",
      _invalid: { color: "{colors.destructive}" },
    },
    indicator: {
      lineHeight: 1,
      display: "grid",
      placeItems: "center",
      fontSize: 0,
      "&::after": { ...glyph("M20 6 9 17l-5-5", "14px") },
    },
    description: {
      overflowWrap: "anywhere",
      textStyle: "helper",
      margin: "4px 0 0",
      paddingInlineStart: "24px",
    },
    error: {
      overflowWrap: "anywhere",
      textStyle: "helper",
      color: "destructive",
      marginBlockStart: "4px",
    },
  },
  variants: {
    size: {
      sm: {
        root: { minHeight: 0 },
        control: {
          width: "{sizes.indicator.sm}",
          height: "{sizes.indicator.sm}",
          fontSize: "10px",
        },
        label: { fontSize: "{fontSizes.sm}" },
      },
      md: {
        root: { minHeight: 0 },
        control: {
          width: "{sizes.indicator.md}",
          height: "{sizes.indicator.md}",
        },
        label: { fontSize: "{fontSizes.md}" },
      },
      lg: {
        root: { minHeight: 0 },
        control: {
          width: "{sizes.indicator.lg}",
          height: "{sizes.indicator.lg}",
          fontSize: "18px",
        },
        label: { fontSize: "{fontSizes.lg}" },
      },
    },
    variant: {
      solid: {},
      outline: {
        control: {
          _checked: { bg: "surface", color: "primary", borderColor: "primary" },
        },
      },
    },
  },
  defaultVariants: { size: "md", variant: "solid" },
} satisfies Recipe
