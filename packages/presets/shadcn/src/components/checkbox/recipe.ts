import type { Recipe } from "@destyler-ui/system"

export const checkboxRecipe = {
  slots: ["root", "control", "indicator", "label", "description", "error"],
  base: {
    root: {
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
      _disabled: { opacity: 0.5, cursor: "not-allowed" },
      '&:has(input[aria-invalid=true]) [data-part="control"], &[data-invalid] [data-part="control"]':
        {
          borderColor: "destructive",
        },
      _inputFocus: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          boxShadow: "none",
        },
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
      transitionProperty: "box-shadow",
      transitionDuration: "150ms",
      outline: "none",
      bg: "controlSurface",
      color: "primary",
      _checked: {
        bg: "primary",
        color: "onPrimary",
        borderColor: "{colors.primary}",
      },
    },
    label: { fontWeight: "medium", lineHeight: 1, userSelect: "none" },
    indicator: {
      lineHeight: 1,
      display: "grid",
      placeItems: "center",
      fontSize: 0,
      "&::after": {
        content: '""',
        width: "4px",
        height: "8px",
        borderInlineEnd: "2px solid currentColor",
        borderBlockEnd: "2px solid currentColor",
        transform: "translateY(-1px) rotate(45deg)",
      },
    },
    description: {
      textStyle: "helper",
      margin: "4px 0 0",
      paddingInlineStart: "24px",
    },
    error: {
      textStyle: "helper",
      color: "destructive",
      marginBlockStart: "4px",
    },
  },
  variants: {
    size: {
      sm: {
        root: { minHeight: "{sizes.checkRow.sm}" },
        control: {
          width: "{sizes.indicator.sm}",
          height: "{sizes.indicator.sm}",
          fontSize: "10px",
        },
        label: { fontSize: "{fontSizes.sm}" },
      },
      md: {
        root: { minHeight: "{sizes.checkRow.md}" },
        control: {
          width: "{sizes.indicator.md}",
          height: "{sizes.indicator.md}",
        },
        label: { fontSize: "{fontSizes.md}" },
      },
      lg: {
        root: { minHeight: "{sizes.checkRow.lg}" },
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
          _checked: {
            bg: "surface",
            color: "primary",
            borderColor: "primary",
          },
        },
      },
    },
  },
  defaultVariants: { size: "md", variant: "solid" },
} satisfies Recipe
