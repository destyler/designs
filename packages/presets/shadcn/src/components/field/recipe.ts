import type { Recipe } from "@destyler-ui/system"

export const fieldRecipe = {
  slots: ["root", "label", "input", "description", "error"],
  base: {
    root: {
      display: "grid",
      minWidth: 0,
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: {
      fontWeight: "medium",
      lineHeight: "1.375",
      userSelect: "none",
      overflowWrap: "anywhere",
      _invalid: { color: "{colors.destructive}" },
      _disabled: { opacity: "disabled" },
    },
    input: {
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      border: "1px solid {colors.input}",
      rounded: "lg",
      shadow: "control",
      bg: "controlSurface",
      color: "foreground",
      font: "inherit",
      px: "md",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _invalid: {
        borderColor: "{colors.invalidBorder}",
        boxShadow: "0 0 0 3px {colors.invalidRing}",
        _focusVisible: {
          borderColor: "{colors.invalidBorder}",
          boxShadow: "0 0 0 3px {colors.invalidRing}",
          _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
        },
        _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
        color: "{colors.destructive}",
      },
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
        backgroundColor: "color-mix(in oklch,{colors.input} 50%,transparent)",
      },
      width: "100%",
      lineHeight: "20px",
      padding: "4px 10px",
      transitionProperty:
        "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
      transitionDuration: "150ms",
      outline: "none",
      boxShadow: "none",
      "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
    },
    description: {
      margin: 0,
      color: "secondary",
      fontSize: "md",
      lineHeight: "normal",
      overflowWrap: "anywhere",
    },
    error: {
      margin: 0,
      color: "destructive",
      fontSize: "md",
      lineHeight: "normal",
      overflowWrap: "anywhere",
      fontWeight: "normal",
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minHeight: "{sizes.control.sm}",
          fontSize: "sm",
          height: "{sizes.control.sm}",
        },
      },
      md: {
        input: {
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "lg",
          lineHeight: "24px",
          "@media (min-width: 768px)": { fontSize: "md", lineHeight: "20px" },
        },
      },
      lg: {
        input: {
          minHeight: "{sizes.control.lg}",
          fontSize: "lg",
          height: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
