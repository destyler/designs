import type { Recipe } from "@destyler-ui/system"

export const otpInputRecipe = {
  slots: ["root", "label", "control", "input"],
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
      lineHeight: "1",
      userSelect: "none",
      overflowWrap: "anywhere",
    },
    control: {
      display: "flex",
      flexWrap: "nowrap",
      gap: "0",
      alignItems: "center",
      minW: "0",
    },
    input: {
      boxSizing: "border-box",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.md}",
      shadow: "{shadows.control}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      font: "inherit",
      px: "{spacing.xs}",
      position: "relative",
      lineHeight: "20px",
      transitionProperty: "all",
      transitionDuration: "150ms",
      outline: "none",
      borderRadius: "{radii.control}",
      borderInlineEndWidth: "0",
      textAlign: "center",
      fontVariantNumeric: "tabular-nums",
      boxShadow: "{shadows.glassControl}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      backgroundColor: "{colors.controlSurface}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        position: "relative",
        zIndex: "1",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:first-of-type": {
        borderStartStartRadius: "{radii.lg}",
        borderEndStartRadius: "{radii.lg}",
      },
      "&:last-of-type": {
        borderStartEndRadius: "{radii.lg}",
        borderEndEndRadius: "{radii.lg}",
        borderInlineEndWidth: "1px",
      },
      "&::placeholder": {
        color: "transparent",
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
  },
  variants: {
    size: {
      sm: {
        input: {
          w: "{sizes.control.sm}",
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
          fontSize: "{fontSizes.md}",
        },
      },
      md: {
        input: {
          w: "{sizes.control.md}",
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        input: {
          w: "{sizes.control.lg}",
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
