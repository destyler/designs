import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: checkbox.scss. */
export const checkboxRecipe = {
  slots: ["root", "control", "indicator", "label", "description", "error"],
  base: {
    root: {
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontFamily: "{fonts.body}",
      _disabled: {
        cursor: "not-allowed",
      },
      color: "text",
      fontWeight: "medium",
      _inputFocus: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      "&[data-invalid] [data-part=control]": {
        borderColor: "destructive",
      },
      "&:has(input[aria-invalid=true]) [data-part=control]": {
        borderColor: "destructive",
      },
      "&:has([data-part=control][data-state=checked]) [data-part=label]": {
        color: "primary",
      },
    },
    control: {
      boxSizing: "border-box",
      display: "grid",
      placeItems: "center",
      flex: "none",
      border: "1px solid {colors.input}",
      bg: "controlSurface",
      color: "onPrimary",
      boxShadow: "none",
      outline: "none",
      transition: "border-color 250ms,background-color 250ms",
      _reducedMotion: { transition: "none" },
      "@media (hover: hover)": {
        _hover: {
          borderColor: "primary",
        },
      },
      _checked: {
        bg: "primary",
        borderColor: "primary",
      },
      _disabled: {
        bg: "disabledBg",
        borderColor: "input",
        color: "placeholder",
      },
      _forcedColors: {
        borderColor: "CanvasText",
        _checked: {
          bg: "Highlight",
          color: "HighlightText",
        },
      },
      borderRadius: "2px",
      _indeterminate: {
        bg: "primary",
        borderColor: "primary",
      },
    },
    label: {
      lineHeight: 1,
      userSelect: "none",
      fontSize: "md",
      fontWeight: "medium",
      color: "text",
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "disabledText",
      },
    },
    indicator: {
      transition: "transform 150ms ease-in 50ms",
      _reducedMotion: { transition: "none" },
      lineHeight: 1,
      display: "grid",
      placeItems: "center",
      fontSize: "12px",
      "&::after": {
        content: '""',
        display: "block",
        width: "14px",
        height: "14px",
        backgroundColor: "currentColor",
        maskImage: iconMask("Check"),
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      color: "onPrimary",
    },
    description: {
      margin: 0,
      paddingInlineStart: "24px",
      fontSize: "sm",
      lineHeight: 1.5,
      color: "secondary",
    },
    error: {
      marginBlockStart: "4px",
      fontSize: "sm",
      lineHeight: 1.5,
      color: "destructive",
      margin: 0,
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          minHeight: "{sizes.control.sm}",
        },
        control: {
          width: "{sizes.indicator.sm}",
          height: "{sizes.indicator.sm}",
          fontSize: "10px",
          w: "{sizes.indicator.sm}",
          h: "{sizes.indicator.sm}",
        },
        label: {
          fontSize: "sm",
        },
      },
      md: {
        root: {
          minHeight: "{sizes.control.md}",
        },
        control: {
          width: "{sizes.indicator.md}",
          height: "{sizes.indicator.md}",
          w: "{sizes.indicator.md}",
          h: "{sizes.indicator.md}",
        },
        label: {
          fontSize: "md",
        },
      },
      lg: {
        root: {
          minHeight: "{sizes.control.lg}",
        },
        control: {
          width: "{sizes.indicator.lg}",
          height: "{sizes.indicator.lg}",
          fontSize: "18px",
          w: "{sizes.indicator.lg}",
          h: "{sizes.indicator.lg}",
        },
        label: {
          fontSize: "md",
        },
      },
    },
    variant: {
      solid: {
        control: {
          _checked: {
            bg: "primary",
            borderColor: "primary",
          },
        },
      },
      outline: {
        control: {
          _checked: {
            bg: "controlSurface",
            borderColor: "primary",
            color: "primary",
          },
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "solid",
  },
} satisfies Recipe
