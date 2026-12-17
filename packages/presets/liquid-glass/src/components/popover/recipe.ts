import type { Recipe } from "@destyler-ui/system"

export const popoverRecipe = {
  slots: [
    "trigger",
    "positioner",
    "content",
    "arrow",
    "arrowTip",
    "title",
    "description",
    "closeTrigger",
    "body",
  ],
  base: {
    trigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      flexShrink: "0",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      minW: "0",
      maxW: "100%",
      minH: "{sizes.control.md}",
      px: "16px",
      py: "8px",
      rounded: "{radii.md}",
      border: "1px solid {colors.glassEdge}",
      fontFamily: "{fonts.body}",
      fontSize: "{fontSizes.md}",
      fontWeight: "{fontWeights.medium}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      transitionProperty: "all",
      transitionDuration: "150ms",
      outline: "none",
      cursor: "pointer",
      shadow: "{shadows.control}",
      bg: "{colors.surface}",
      color: "{colors.foreground}",
      borderRadius: "{radii.control}",
      boxShadow: "{shadows.glassControl}",
      backgroundColor: "{colors.controlSurface}",
      p: "0 10px",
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
        pointerEvents: "none",
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([data-invalid],[aria-invalid=true]):focus-visible": {
        shadow: "0 0 0 3px {colors.invalidRing}",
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
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
    },
    positioner: {
      zIndex: "{zIndex.modal}",
    },
    arrow: {
      display: "none",
      "--arrow-size": "0px",
    },
    arrowTip: {
      display: "none",
      bg: "{colors.panelSolid}",
    },
    content: {
      boxSizing: "border-box",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.panel}",
      background: "{colors.popover}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.glassPanel}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,center)",
      outline: "none",
      maxBlockSize: "min(26rem, var(--available-height, calc(100vh - 2rem)))",
      overflow: "auto",
      borderRadius: "{radii.lg}",
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      lineHeight: "20px",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      bg: "{colors.popover}",
      backdropFilter: "blur(22px) saturate(155%)",
      WebkitBackdropFilter: "blur(22px) saturate(155%)",
      "&[data-state=open]": {
        animation: "rd-liquid-glass-enter 100ms ease-out",
      },
      _reducedMotion: {
        animation: "none",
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
      "@media (prefers-reduced-transparency: reduce)": {
        bg: "{colors.panelSolid}",
        backgroundImage: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
    title: {
      fontWeight: "{fontWeights.medium}",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      m: "0",
    },
    description: {
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      marginBlockStart: "{spacing.xs}",
      m: "-8px 0 0",
    },
    closeTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.outlineButtonBorder}",
      rounded: "999px",
      shadow: "none",
      background: "{colors.surface}",
      color: "{colors.foreground}",
      px: "{spacing.md}",
      py: "{spacing.xs}",
      cursor: "pointer",
      fontWeight: "{fontWeights.medium}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      gap: "6px",
      bg: "{colors.outlineButtonSurface}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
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
      },
      "&:hover": {
        bg: "{colors.glassSelected}",
      },
    },
    body: {
      my: "0",
      minInlineSize: "0",
      "&:empty": {
        display: "none",
      },
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
          minH: "{sizes.control.sm}",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
          minH: "{sizes.control.sm}",
        },
        content: {
          p: "{spacing.sm}",
          fontSize: "{fontSizes.sm}",
          inlineSize:
            "min(16rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
      md: {
        trigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
          minH: "{sizes.control.md}",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
          minH: "{sizes.control.md}",
        },
        content: {
          p: "10px",
          fontSize: "{fontSizes.md}",
          inlineSize:
            "min(18rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
      lg: {
        trigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
          minH: "{sizes.control.lg}",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
          minH: "{sizes.control.lg}",
        },
        content: {
          p: "{spacing.lg}",
          fontSize: "{fontSizes.lg}",
          inlineSize:
            "min(24rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
