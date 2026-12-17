import type { Recipe } from "@destyler-ui/system"

export const signatureRecipe = {
  slots: [
    "root",
    "label",
    "hint",
    "control",
    "guide",
    "segment",
    "segmentPath",
    "actions",
    "status",
    "clearTrigger",
  ],
  base: {
    root: {
      display: "grid",
      gap: "{spacing.sm}",
      minInlineSize: "0",
    },
    label: {
      fontSize: "{fontSizes.md}",
      fontWeight: "{fontWeights.semibold}",
    },
    hint: {
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      m: "0",
    },
    control: {
      position: "relative",
      boxSizing: "border-box",
      minInlineSize: "0",
      overflow: "hidden",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.panel}",
      background: "{colors.surface}",
      color: "{colors.foreground}",
      cursor: "crosshair",
      borderRadius: "{radii.lg}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      bg: "{colors.glassFrame}",
      "&[data-disabled]": {
        cursor: "not-allowed",
        touchAction: "auto !important",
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
    guide: {
      position: "absolute",
      insetInline: "{spacing.md}",
      insetBlockEnd: "2rem",
      borderBlockEnd: "1px dashed {colors.outline}",
      pointerEvents: "none",
    },
    segment: {
      pointerEvents: "none",
    },
    segmentPath: {
      color: "{colors.foreground}",
    },
    actions: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "{spacing.sm}",
    },
    status: {
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      m: "0",
    },
    clearTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.control}",
      shadow: "{shadows.glassControl}",
      background: "{colors.surface}",
      color: "{colors.foreground}",
      px: "{spacing.md}",
      py: "{spacing.xs}",
      cursor: "pointer",
      fontWeight: "{fontWeights.medium}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      gap: "6px",
      bg: "{colors.controlSurface}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      borderColor: "{colors.outlineButtonBorder}",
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
        "&:hover": {
          bg: "{colors.outlineButtonHover}",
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
          inlineSize: "min(24rem, 100%)",
        },
        control: {
          blockSize: "9rem",
        },
        clearTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "0.8rem",
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
        },
      },
      md: {
        root: {
          inlineSize: "min(32rem, 100%)",
        },
        control: {
          blockSize: "12rem",
        },
        clearTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
        },
      },
      lg: {
        root: {
          inlineSize: "min(40rem, 100%)",
        },
        control: {
          blockSize: "15rem",
        },
        clearTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
