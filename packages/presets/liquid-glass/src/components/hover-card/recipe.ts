import type { Recipe } from "@destyler-ui/system"

export const hoverCardRecipe = {
  slots: ["root", "trigger", "positioner", "content", "title", "description"],
  base: {
    root: {
      display: "inline-block",
      maxInlineSize: "100%",
    },
    trigger: {
      color: "{colors.link}",
      textDecoration: "none",
      textUnderlineOffset: "3px",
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
      "@media (hover: hover)": {
        "&:hover": {
          textDecoration: "none",
        },
      },
    },
    positioner: {
      display: "block",
      zIndex: "{zIndex.modal}",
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
      gap: "0",
      maxInlineSize: "100%",
      lineHeight: "20px",
      borderRadius: "{radii.lg}",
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
      "&:not([hidden])": {
        display: "grid",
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
      fontWeight: "{fontWeights.semibold}",
    },
    description: {
      color: "{colors.popoverForeground}",
    },
  },
  variants: {
    size: {
      sm: {
        content: {
          p: "{spacing.sm}",
          fontSize: "{fontSizes.sm}",
          inlineSize: "min(15rem, calc(100vw - 24px))",
        },
      },
      md: {
        content: {
          p: "10px",
          fontSize: "{fontSizes.md}",
          inlineSize: "min(16rem, calc(100vw - 24px))",
        },
      },
      lg: {
        content: {
          p: "{spacing.lg}",
          fontSize: "{fontSizes.lg}",
          inlineSize: "min(22rem, calc(100vw - 24px))",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
