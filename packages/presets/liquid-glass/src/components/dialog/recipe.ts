import type { Recipe } from "@destyler-ui/system"

export const dialogRecipe = {
  slots: [
    "trigger",
    "backdrop",
    "positioner",
    "content",
    "title",
    "description",
    "body",
    "closeTrigger",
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
      rounded: "{radii.lg}",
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
      bg: "{colors.primary}",
      color: "{colors.onPrimary}",
      h: "{sizes.control.md}",
      p: "0 10px",
      backgroundClip: "padding-box",
      userSelect: "none",
      backgroundImage:
        "linear-gradient(178deg,rgb(255 255 255 / 28%),transparent 75%)",
      shadow: "{shadows.glassControl}",
      borderRadius: "{radii.control}",
      backgroundColor: "{colors.primary}",
      borderColor: "{colors.primary}",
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
      "@media (hover: hover)": {
        "&:hover": {
          bg: "color-mix(in oklch,{colors.primary} 80%,transparent)",
        },
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.actionHover}",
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
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.actionHover}",
        color: "{colors.onPrimary}",
      },
    },
    backdrop: {
      position: "fixed",
      inset: "0",
      bg: "{colors.glassScrim}",
      zIndex: "{zIndex.modal}",
      backdropFilter: "blur(4px)",
      "&[data-state=open]": {
        animation: "rd-liquid-glass-fade 100ms ease-out",
      },
      _reducedMotion: {
        animation: "none",
      },
    },
    positioner: {
      position: "fixed",
      inset: "0",
      display: "grid",
      placeItems: "center",
      p: "16px",
      zIndex: "{zIndex.modal}",
    },
    content: {
      boxSizing: "border-box",
      zIndex: "{zIndex.modal}",
      maxW: "100%",
      maxH: "calc(100dvh - 32px)",
      overflowY: "auto",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.xl}",
      bg: "{colors.popover}",
      color: "{colors.popoverForeground}",
      fontFamily: "{fonts.body}",
      display: "grid",
      position: "relative",
      gap: "{spacing.4}",
      shadow: "{shadows.modal}",
      outline: "none",
      boxShadow: "{shadows.glassPanel}",
      fontSize: "{fontSizes.md}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderRadius: "{radii.panel}",
      backgroundColor: "{colors.popover}",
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
      m: "0",
      fontWeight: "{fontWeights.medium}",
      fontSize: "{fontSizes.lg}",
      lineHeight: "1",
      px: "0",
      textAlign: "start",
      paddingInlineEnd: "28px",
      "@media (min-width: 640px)": {
        textAlign: "start",
        paddingInlineStart: "0",
      },
    },
    description: {
      textStyle: "helper",
      m: "-8px 0 0",
      textAlign: "start",
      "@media (min-width: 640px)": {
        textAlign: "start",
      },
    },
    body: {
      py: "0",
      fontSize: "{fontSizes.md}",
      minW: "0",
      "& > :first-child": {
        marginBlockStart: "0",
      },
      "& > :last-child": {
        marginBlockEnd: "0",
      },
    },
    closeTrigger: {
      position: "absolute",
      insetBlockStart: "8px",
      insetInlineEnd: "8px",
      display: "grid",
      placeItems: "center",
      w: "28px",
      h: "28px",
      minH: "0",
      p: "0",
      border: "0",
      rounded: "999px",
      background: "transparent",
      color: "{colors.foreground}",
      opacity: "1",
      fontSize: "0",
      cursor: "pointer",
      borderRadius: "{radii.md}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&::before": {
        display: "none",
      },
      "&::after": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M18%206%206%2018%20M6%206%2018%2018%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      "@media (hover: hover)": {
        "&:hover": {
          bg: "{colors.highlight}",
        },
      },
      "&:hover": {
        bg: "{colors.glassSelected}",
      },
    },
  },
  variants: {
    size: {
      sm: {
        content: {
          w: "min({sizes.dialog.sm},100%)",
          p: "16px",
        },
      },
      md: {
        content: {
          w: "min({sizes.dialog.md},100%)",
          p: "16px",
        },
      },
      lg: {
        content: {
          w: "min({sizes.dialog.lg},100%)",
          p: "16px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
