import type { Recipe } from "@destyler-ui/system"

export const checkboxRecipe = {
  slots: ["root", "control", "indicator", "label", "description", "error"],
  base: {
    root: {
      minW: "0",
      maxInlineSize: "100%",
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
      "&:is([data-disabled],:disabled)": {
        opacity: "0.5",
        cursor: "not-allowed",
      },
      '&:has(input:focus-visible) [data-part="control"]': {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
      '&[data-invalid] [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        "&[data-state=checked]": {
          borderColor: "{colors.primary}",
        },
        _forcedColors: {
          outline: "1px solid CanvasText",
          shadow: "none",
        },
      },
      '&:has(input[aria-invalid=true]) [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        "&[data-state=checked]": {
          borderColor: "{colors.primary}",
        },
        _forcedColors: {
          outline: "1px solid CanvasText",
          shadow: "none",
        },
      },
      '&[data-invalid]:has(input:focus-visible) [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        "&[data-state=checked]": {
          borderColor: "{colors.primary}",
        },
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
    },
    control: {
      boxSizing: "border-box",
      display: "grid",
      placeItems: "center",
      flex: "none",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.xs}",
      shadow: "{shadows.control}",
      transitionProperty:
        "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
      transitionDuration: "150ms",
      outline: "none",
      bg: "{colors.controlSurface}",
      color: "{colors.primary}",
      boxShadow: "{shadows.glassControl}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderRadius: "{radii.sm}",
      '&[data-state="checked"]': {
        bg: "{colors.primary}",
        color: "{colors.onPrimary}",
        borderColor: "{colors.primary}",
      },
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
    label: {
      minW: "0",
      overflowWrap: "anywhere",
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1",
      userSelect: "none",
      "&:is([data-invalid],[aria-invalid=true])": {
        color: "{colors.destructive}",
      },
    },
    indicator: {
      lineHeight: "1",
      display: "grid",
      placeItems: "center",
      fontSize: "0",
      filter: "drop-shadow(0 1px 1px rgb(16 44 74 / 22%))",
      "&::after": {
        content: '""',
        display: "block",
        w: "14px",
        h: "14px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M20%206%209%2017l-5-5%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      _forcedColors: {
        filter: "none",
      },
    },
    description: {
      textStyle: "helper",
      overflowWrap: "anywhere",
      m: "4px 0 0",
      paddingInlineStart: "24px",
    },
    error: {
      textStyle: "helper",
      overflowWrap: "anywhere",
      color: "{colors.destructive}",
      marginBlockStart: "4px",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          minH: "0",
        },
        control: {
          w: "{sizes.indicator.sm}",
          h: "{sizes.indicator.sm}",
          fontSize: "10px",
        },
        label: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        root: {
          minH: "0",
        },
        control: {
          w: "{sizes.indicator.md}",
          h: "{sizes.indicator.md}",
        },
        label: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          minH: "0",
        },
        control: {
          w: "{sizes.indicator.lg}",
          h: "{sizes.indicator.lg}",
          fontSize: "18px",
        },
        label: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
    variant: {
      solid: {},
      outline: {
        control: {
          '&[data-state="checked"]': {
            bg: "{colors.surface}",
            color: "{colors.primary}",
            borderColor: "{colors.primary}",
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
