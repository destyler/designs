import type { Recipe } from "@destyler-ui/system"

export const numberInputRecipe = {
  slots: [
    "root",
    "label",
    "control",
    "decrementTrigger",
    "input",
    "incrementTrigger",
    "description",
    "error",
  ],
  base: {
    root: {
      display: "grid",
      gap: "{spacing.sm}",
      minW: "0",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
      gridTemplateColumns: "minmax(0,1fr)",
      "&:has([data-part=input][aria-invalid=true]) [data-part=label]": {
        color: "{colors.destructive}",
      },
    },
    label: {
      fontWeight: "{fontWeights.medium}",
    },
    control: {
      display: "flex",
      alignItems: "stretch",
      gap: "0",
      flexWrap: "nowrap",
      minW: "0",
      border: "1px solid {colors.input}",
      rounded: "{radii.lg}",
      bg: "{colors.controlSurface}",
      shadow: "none",
      "&:has([data-part=input]:focus-visible)": {
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
      "&:has([data-part=input][aria-invalid=true])": {
        borderColor: "{colors.invalidBorder}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        _forcedColors: {
          outline: "1px solid CanvasText",
          shadow: "none",
        },
      },
      "&:has([data-part=input][aria-invalid=true]:focus-visible)": {
        borderColor: "{colors.invalidBorder}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
    },
    input: {
      boxSizing: "border-box",
      flex: "1 1 5ch",
      minW: "0",
      px: "10px",
      font: "inherit",
      border: "1px solid {colors.glassEdge}",
      borderInlineWidth: "0",
      rounded: "{radii.control}",
      bg: "transparent",
      color: "{colors.foreground}",
      lineHeight: "20px",
      outline: "none",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      backgroundColor: "{colors.controlSurface}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        shadow: "none",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        color: "{colors.destructive}",
        borderColor: "{colors.destructive}",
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
    decrementTrigger: {
      boxSizing: "border-box",
      border: "1px solid {colors.glassEdge}",
      borderStartStartRadius: "{radii.md}",
      borderEndStartRadius: "{radii.md}",
      bg: "transparent",
      color: "{colors.foreground}",
      font: "inherit",
      cursor: "pointer",
      rounded: "{radii.control}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      backgroundColor: "{colors.controlSurface}",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        shadow: "inset 0 0 0 2px {colors.ringHalf}",
        _forcedColors: {
          outlineColor: "Highlight",
          shadow: "none",
        },
      },
      "@media (hover: hover)": {
        "&:hover": {
          bg: "{colors.mutedSurface}",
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
    incrementTrigger: {
      boxSizing: "border-box",
      border: "1px solid {colors.glassEdge}",
      borderStartEndRadius: "{radii.md}",
      borderEndEndRadius: "{radii.md}",
      bg: "transparent",
      color: "{colors.foreground}",
      font: "inherit",
      cursor: "pointer",
      rounded: "{radii.control}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      backgroundColor: "{colors.controlSurface}",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        shadow: "inset 0 0 0 2px {colors.ringHalf}",
        _forcedColors: {
          outlineColor: "Highlight",
          shadow: "none",
        },
      },
      "@media (hover: hover)": {
        "&:hover": {
          bg: "{colors.mutedSurface}",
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
    description: {
      textStyle: "helper",
      m: "6px 0 0",
      textAlign: "start",
      "@media (min-width: 640px)": {
        textAlign: "start",
      },
    },
    error: {
      textStyle: "helper",
      color: "{colors.destructive}",
      marginBlockStart: "4px",
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minH: "calc({sizes.control.sm} - 2px)",
          fontSize: "{fontSizes.sm}",
        },
        decrementTrigger: {
          minW: "{sizes.control.sm}",
        },
        incrementTrigger: {
          minW: "{sizes.control.sm}",
        },
      },
      md: {
        input: {
          minH: "calc({sizes.control.md} - 2px)",
          fontSize: "{fontSizes.md}",
        },
        decrementTrigger: {
          minW: "{sizes.control.md}",
        },
        incrementTrigger: {
          minW: "{sizes.control.md}",
        },
      },
      lg: {
        input: {
          minH: "calc({sizes.control.lg} - 2px)",
          fontSize: "{fontSizes.lg}",
        },
        decrementTrigger: {
          minW: "{sizes.control.lg}",
        },
        incrementTrigger: {
          minW: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
