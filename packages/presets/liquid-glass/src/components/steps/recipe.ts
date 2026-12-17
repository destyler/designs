import type { Recipe } from "@destyler-ui/system"

export const stepsRecipe = {
  slots: [
    "primitiveRoot",
    "prevTrigger",
    "nextTrigger",
    "root",
    "list",
    "description",
    "actions",
    "item",
    "status",
  ],
  base: {
    root: {
      minW: "0",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    primitiveRoot: {
      minW: "0",
    },
    list: {
      display: "grid",
      gap: "{spacing.2}",
      my: "0 {spacing.3}",
      paddingInlineStart: "1.75rem",
    },
    item: {
      p: "{spacing.1} {spacing.2}",
      overflowWrap: "anywhere",
      rounded: "{radii.control}",
      "&[data-current]": {
        fontWeight: "{fontWeights.bold}",
        borderInlineStart: "2px solid {colors.primary}",
      },
      "&[data-complete]::marker": {
        color: "{colors.primary}",
        fontWeight: "{fontWeights.bold}",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&[data-highlighted]": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:is([data-selected],[aria-selected=true])": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:is([aria-current=page],[aria-selected=true],[data-selected],[data-current],[data-active])":
        {
          bg: "{colors.glassSelected}",
          color: "{colors.foreground}",
          borderColor: "{colors.glassEdge}",
          _forcedColors: {
            bg: "Highlight",
            color: "HighlightText",
            borderColor: "Highlight",
          },
        },
    },
    description: {
      m: "{spacing.1} 0 0",
      color: "{colors.secondary}",
      fontWeight: "{fontWeights.normal}",
      fontSize: "{fontSizes.sm}",
    },
    actions: {
      display: "flex",
      flexWrap: "wrap",
      gap: "{spacing.2}",
    },
    prevTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minH: "{sizes.control.md}",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.control}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      borderColor: "{colors.outlineButtonBorder}",
      gap: "6px",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      fontWeight: "{fontWeights.medium}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      boxShadow: "none",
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
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&[aria-expanded=true]": {
        bg: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
        "&:hover": {
          bg: "{colors.outlineButtonHover}",
          color: "{colors.foreground}",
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
    nextTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minH: "{sizes.control.md}",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.control}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.primary}",
      color: "{colors.onPrimary}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      borderColor: "{colors.primary}",
      gap: "6px",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      fontWeight: "{fontWeights.medium}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      boxShadow: "none",
      backgroundImage:
        "linear-gradient(178deg,rgb(255 255 255 / 28%),transparent 75%)",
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
        cursor: "not-allowed",
      },
      "&[aria-expanded=true]": {
        bg: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.actionHover}",
          color: "{colors.onPrimary}",
        },
        "&:hover": {
          bg: "color-mix(in oklch,{colors.primary} 80%,transparent)",
          color: "{colors.onPrimary}",
        },
      },
      _forcedColors: {
        backgroundImage: "none",
        bg: "ButtonFace",
        color: "ButtonText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.actionHover}",
        color: "{colors.onPrimary}",
      },
    },
    status: {
      color: "{colors.foreground}",
      fontWeight: "{fontWeights.medium}",
      "&:not(:empty)": {
        marginBlockStart: "{spacing.2}",
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
        prevTrigger: {
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
          fontSize: "0.8rem",
        },
        nextTrigger: {
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
          fontSize: "0.8rem",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
        prevTrigger: {
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
        nextTrigger: {
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
        prevTrigger: {
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
        },
        nextTrigger: {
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
