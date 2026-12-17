import type { Recipe } from "@destyler-ui/system"

export const fieldRecipe = {
  slots: ["root", "label", "input", "description", "error"],
  base: {
    root: {
      display: "grid",
      minW: "0",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
    },
    label: {
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1.375",
      userSelect: "none",
      overflowWrap: "anywhere",
      "&:is([data-invalid],[aria-invalid=true])": {
        color: "{colors.destructive}",
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
      },
    },
    input: {
      boxSizing: "border-box",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.lg}",
      shadow: "{shadows.control}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      font: "inherit",
      px: "{spacing.md}",
      w: "100%",
      lineHeight: "20px",
      p: "4px 10px",
      transitionProperty:
        "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
      transitionDuration: "150ms",
      outline: "none",
      boxShadow: "{shadows.glassControl}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderRadius: "{radii.control}",
      backgroundColor: "{colors.controlSurface}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        color: "{colors.destructive}",
        "&:focus-visible": {
          borderColor: "{colors.invalidBorder}",
          shadow: "0 0 0 3px {colors.invalidRing}",
          _forcedColors: {
            outline: "2px solid Highlight",
            shadow: "none",
          },
        },
        _forcedColors: {
          outline: "1px solid CanvasText",
          shadow: "none",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
        bg: "color-mix(in oklch,{colors.input} 50%,transparent)",
      },
      "&::placeholder": {
        color: "{colors.secondary}",
        opacity: "1",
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
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
      },
    },
    description: {
      m: "0",
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      overflowWrap: "anywhere",
    },
    error: {
      m: "0",
      color: "{colors.destructive}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      overflowWrap: "anywhere",
      fontWeight: "{fontWeights.normal}",
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minH: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
          h: "{sizes.control.sm}",
        },
      },
      md: {
        input: {
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
          fontSize: "{fontSizes.lg}",
          lineHeight: "24px",
          "@media (min-width: 768px)": {
            fontSize: "{fontSizes.md}",
            lineHeight: "20px",
          },
        },
      },
      lg: {
        input: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
          h: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
