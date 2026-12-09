import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: checkbox.scss. */
export const checkboxRecipe = {
  slots: ["root", "control", "indicator", "label", "description", "error"],
  base: {
    root: {
      maxInlineSize: "100%",
      minWidth: 0,
      position: "relative",
      display: "inline-flex",
      cursor: "pointer",
      userSelect: "none",
      alignItems: "center",
      gap: "8px",
      fontFamily: "{fonts.body}",
      _disabled: {
        cursor: "not-allowed",
      },
      color: "text",
      fontWeight: "medium",
      _inputFocus: {
        outline: "2px solid {colors.primary}",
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
    },
    control: {
      boxSizing: "border-box",
      position: "relative",
      display: "inline-block",
      flex: "none",
      border: "1px solid {colors.input}",
      borderRadius: "2px",
      bg: "controlSurface",
      color: "onPrimary",
      boxShadow: "none",
      outline: "none",
      transition:
        "border-color 250ms cubic-bezier(.71,-.46,.29,1.46),background-color 250ms cubic-bezier(.71,-.46,.29,1.46),outline 250ms cubic-bezier(.71,-.46,.29,1.46)",
      _reducedMotion: { transition: "none" },
      // Keep the check mark mounted on the control to animate both directions,
      // independent of the primitives hiding their indicator slot when unchecked.
      "&::after": {
        boxSizing: "content-box",
        content: '""',
        position: "absolute",
        left: "50%",
        top: "50%",
        width: "3px",
        height: "7px",
        border: "1px solid transparent",
        borderLeft: 0,
        borderTop: 0,
        transform: "translate(-45%,-60%) rotate(45deg) scaleY(0)",
        transformOrigin: "center",
        transition: "transform 150ms ease-in 50ms",
        _reducedMotion: { transition: "none" },
      },
      "@media (hover: hover)": {
        "&:hover:not([data-disabled])": {
          borderColor: "primary",
        },
      },
      _checked: {
        bg: "primary",
        borderColor: "primary",
        "&::after": {
          transform: "translate(-45%,-60%) rotate(45deg) scaleY(1)",
          borderColor: "currentColor",
        },
      },
      _indeterminate: {
        bg: "primary",
        borderColor: "primary",
        "&::before": {
          content: '""',
          position: "absolute",
          display: "block",
          bg: "currentColor",
          height: "2px",
          transform: "scale(.5)",
          left: 0,
          right: 0,
          top: "5px",
        },
        "&::after": { display: "none" },
      },
      _disabled: {
        bg: "disabledBg",
        borderColor: "input",
        color: "placeholder",
        _checked: {
          bg: "borderExtraLight",
          borderColor: "input",
        },
        _indeterminate: {
          bg: "borderExtraLight",
          borderColor: "input",
        },
      },
      _forcedColors: {
        borderColor: "CanvasText",
        _checked: {
          bg: "Highlight",
          color: "HighlightText",
        },
      },
    },
    label: {
      minWidth: 0,
      overflowWrap: "anywhere",
      lineHeight: 1,
      userSelect: "none",
      fontSize: "md",
      fontWeight: "medium",
      color: "text",
      _checked: { color: "primary" },
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "placeholder",
        _checked: { color: "placeholder" },
      },
    },
    // Theme Chalk draws the persistent mark as control::after, not an SVG.
    indicator: {
      display: "none",
    },
    description: {
      overflowWrap: "anywhere",
      margin: 0,
      paddingInlineStart: "22px",
      fontSize: "sm",
      lineHeight: 1.5,
      color: "secondary",
    },
    error: {
      overflowWrap: "anywhere",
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
          w: "{sizes.indicator.sm}",
          h: "{sizes.indicator.sm}",
          "&::after": { width: "2px", height: "6px" },
          _indeterminate: { "&::before": { top: "4px" } },
        },
        label: {
          fontSize: "sm",
        },
        description: { paddingInlineStart: "20px" },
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
          _disabled: {
            _checked: { bg: "borderExtraLight", borderColor: "input" },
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
          _disabled: {
            _checked: {
              bg: "borderExtraLight",
              borderColor: "input",
              color: "placeholder",
            },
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
