import type { Recipe } from "@destyler-ui/system"

export const toggleRecipe = {
  slots: ["root"],
  base: {
    root: {
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      maxW: "100%",
      px: "8px",
      gap: "4px",
      whiteSpace: "nowrap",
      lineHeight: "20px",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      outline: "none",
      overflowWrap: "anywhere",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.control}",
      rounded: "{radii.lg}",
      bg: "transparent",
      color: "{colors.foreground}",
      fontWeight: "{fontWeights.medium}",
      cursor: "pointer",
      boxShadow: "{shadows.glassControl}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderRadius: "{radii.control}",
      backgroundColor: "{colors.controlSurface}",
      '&[data-state="on"]': {
        bg: "{colors.mutedSurface}",
        color: "{colors.foreground}",
        backgroundColor: "{colors.glassSelected}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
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
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        pointerEvents: "none",
      },
      "@media (hover: hover)": {
        "&:hover": {
          bg: "{colors.mutedSurface}",
          color: "{colors.foreground}",
        },
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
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
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          minH: "{sizes.control.sm}",
          minW: "{sizes.control.sm}",
          fontSize: "0.8rem",
          px: "10px",
          h: "{sizes.control.sm}",
          rounded: "{radii.md}",
        },
      },
      md: {
        root: {
          minH: "{sizes.control.md}",
          minW: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
          px: "10px",
        },
      },
      lg: {
        root: {
          minH: "{sizes.control.lg}",
          minW: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          px: "10px",
          h: "{sizes.control.lg}",
        },
      },
    },
    variant: {
      outline: {},
      solid: {
        root: {
          bg: "{colors.highlight}",
          borderColor: "transparent",
          '&[data-state="on"]': {
            bg: "{colors.primary}",
            color: "{colors.onPrimary}",
          },
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "outline",
  },
} satisfies Recipe
