import type { Recipe } from "@destyler-ui/system"

export const menuRecipe = {
  slots: ["trigger", "positioner", "content", "item", "root"],
  base: {
    root: {
      position: "relative",
      display: "inline-block",
      maxInlineSize: "100%",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    trigger: {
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
      gap: "6px",
      maxInlineSize: "100%",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      fontWeight: "{fontWeights.medium}",
      lineHeight: "20px",
      whiteSpace: "normal",
      paddingInlineEnd: "8px",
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
      "& > span[aria-hidden=true]": {
        flexShrink: "0",
        fontSize: "0",
        lineHeight: "0",
        display: "grid",
        placeItems: "center",
        w: "16px",
        h: "16px",
        color: "inherit",
      },
      "& > span[aria-hidden=true]::after": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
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
    positioner: {
      zIndex: "{zIndex.modal}",
    },
    content: {
      boxSizing: "border-box",
      minInlineSize: "min(8rem, 85vw)",
      maxInlineSize: "min(24rem, 90vw)",
      maxBlockSize: "var(--available-height,calc(100dvh - 2rem))",
      overflowX: "hidden",
      overflowY: "auto",
      transformOrigin: "var(--transform-origin,center)",
      zIndex: "{zIndex.modal}",
      p: "{spacing.1}",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.panel}",
      color: "{colors.popoverForeground}",
      bg: "{colors.popover}",
      shadow: "{shadows.glassPanel}",
      borderRadius: "{radii.lg}",
      inlineSize: "var(--reference-width)",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      backdropFilter: "blur(22px) saturate(155%)",
      WebkitBackdropFilter: "blur(22px) saturate(155%)",
      "&[data-state=open]": {
        animation: "rd-liquid-glass-enter 100ms ease-out",
      },
      _reducedMotion: {
        animation: "none",
      },
      "&:focus-visible": {
        outline: "none",
        shadow:
          "0 0 0 1px color-mix(in oklch,{colors.foreground} 10%,transparent), {shadows.overlay}",
        _forcedColors: {
          outline: "1px solid Highlight",
          shadow: "none",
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
      "@media (prefers-reduced-transparency: reduce)": {
        bg: "{colors.panelSolid}",
        backgroundImage: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
    item: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      lineHeight: "20px",
      gap: "6px",
      p: "4px 6px",
      outline: "none",
      userSelect: "none",
      rounded: "{radii.control}",
      overflowWrap: "anywhere",
      cursor: "default",
      "&[data-highlighted]": {
        color: "{colors.foreground}",
        bg: "{colors.glassSelected}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        pointerEvents: "none",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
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
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
        trigger: {
          minH: "{sizes.control.sm}",
          h: "auto",
          fontSize: "0.8rem",
        },
        item: {
          minH: "{sizes.control.sm}",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
        trigger: {
          h: "auto",
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
        trigger: {
          minH: "{sizes.control.lg}",
          h: "auto",
          fontSize: "{fontSizes.md}",
        },
        item: {
          minH: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
