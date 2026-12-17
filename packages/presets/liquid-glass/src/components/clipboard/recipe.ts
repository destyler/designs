import type { Recipe } from "@destyler-ui/system"

export const clipboardRecipe = {
  slots: ["root", "label", "control", "input", "copyTrigger", "status"],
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
      flexWrap: "wrap",
      gap: "{spacing.sm}",
      alignItems: "center",
      minW: "0",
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
      flex: "1 1 12ch",
      boxShadow: "{shadows.glassControl}",
      paddingInline: "10px",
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
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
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
    copyTrigger: {
      boxSizing: "border-box",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.md}",
      shadow: "none",
      bg: "{colors.primary}",
      color: "{colors.foreground}",
      font: "inherit",
      px: "{spacing.md}",
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      fontWeight: "{fontWeights.medium}",
      cursor: "pointer",
      overflowWrap: "anywhere",
      borderColor: "transparent",
      gap: "6px",
      borderRadius: "{radii.control}",
      boxShadow: "{shadows.glassControl}",
      backgroundColor: "{colors.controlSurface}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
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
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      '&[aria-disabled="true"]': {
        cursor: "wait",
      },
      "&[aria-expanded=true]": {
        bg: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
      },
      "@media (hover: hover)": {
        "&:hover": {
          bg: "color-mix(in oklch,{colors.primary} 80%,transparent)",
          color: "{colors.onPrimary}",
        },
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          opacity: "0.9",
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
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
    },
    status: {
      m: "0",
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      overflowWrap: "anywhere",
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minH: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
        copyTrigger: {
          minH: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
        },
      },
      md: {
        input: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
        copyTrigger: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
        },
      },
      lg: {
        input: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
        copyTrigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
