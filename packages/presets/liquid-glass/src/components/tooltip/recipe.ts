import type { Recipe } from "@destyler-ui/system"

export const tooltipRecipe = {
  slots: ["root", "trigger", "positioner", "content", "arrow", "arrowTip"],
  base: {
    root: {
      display: "inline-block",
    },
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
      border: "1px solid {colors.outlineButtonBorder}",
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
      borderRadius: "{radii.lg}",
      boxShadow: "none",
      backgroundColor: "{colors.outlineButtonSurface}",
      p: "0 10px",
      "&:focus-visible": {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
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
      rounded: "{radii.control}",
      background: "{colors.foreground}",
      color: "{colors.tooltipText}",
      shadow: "{shadows.glassPanel}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,center)",
      outline: "none",
      lineHeight: "16px",
      w: "fit-content",
      textWrap: "balance",
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      position: "relative",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      bg: "{colors.tooltipSolid}",
      backdropFilter: "blur(22px) saturate(155%)",
      WebkitBackdropFilter: "blur(22px) saturate(155%)",
      "&[data-state=open]": {
        animation: "rd-liquid-glass-enter 150ms ease-out",
      },
      _reducedMotion: {
        animation: "none",
      },
      "&::after": {
        content: '""',
        position: "absolute",
        w: "10px",
        h: "10px",
        rounded: "2px",
        bg: "{colors.foreground}",
        left: "50%",
        top: "-4px",
        transform: "translateX(-50%) rotate(45deg)",
        pointerEvents: "none",
      },
      '&[data-placement^="top"]::after': {
        top: "auto",
        bottom: "-4px",
      },
      '&[data-placement^="left"]::after': {
        left: "auto",
        right: "-4px",
        top: "50%",
        transform: "translateY(-50%) rotate(45deg)",
      },
      '&[data-placement^="right"]::after': {
        left: "-4px",
        top: "50%",
        transform: "translateY(-50%) rotate(45deg)",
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
        bg: "{colors.tooltipSolid}",
        backgroundImage: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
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
        content: {
          fontSize: "{fontSizes.sm}",
          p: "4px 8px",
          maxInlineSize:
            "min(16rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
      md: {
        trigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
          minH: "{sizes.control.md}",
        },
        content: {
          fontSize: "{fontSizes.sm}",
          p: "6px 12px",
          maxInlineSize:
            "min(20rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
      lg: {
        trigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
          minH: "{sizes.control.lg}",
        },
        content: {
          fontSize: "{fontSizes.md}",
          p: "8px 16px",
          maxInlineSize:
            "min(24rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
