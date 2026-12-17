import type { Recipe } from "@destyler-ui/system"

export const avatarGroupRecipe = {
  slots: ["root", "count", "positioner", "content", "arrow", "arrowTip"],
  base: {
    root: {
      display: "flex",
      alignItems: "center",
      fontFamily: "{fonts.body}",
      "& > .rd-avatar-group-overflow": {
        display: "contents",
      },
    },
    count: {
      position: "relative",
      display: "flex",
      flexShrink: "0",
      alignItems: "center",
      justifyContent: "center",
      rounded: "999px",
      bg: "{colors.mutedSurface}",
      color: "{colors.foreground}",
      shadow: "{shadows.glassControl}",
      marginInlineStart: "-8px",
      fontSize: "{fontSizes.md}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      backgroundColor: "{colors.controlSurface}",
      "&:is(button)": {
        boxSizing: "border-box",
        p: "0",
        fontFamily: "inherit",
        fontWeight: "{fontWeights.normal}",
        cursor: "pointer",
      },
      "&:is(button):focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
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
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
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
    positioner: {
      zIndex: "{zIndex.modal}",
      "&:has(> [data-part=content][hidden]) > [data-part=arrow]": {
        display: "none",
      },
    },
    content: {
      boxSizing: "border-box",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "4px",
      maxInlineSize: "min(calc(100vw - 16px), var(--available-width, 100vw))",
      p: "6px 10px",
      bg: "{colors.foreground}",
      color: "{colors.popoverForeground}",
      rounded: "{radii.panel}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassPanel}",
      backgroundColor: "{colors.popover}",
      backdropFilter: "blur(22px) saturate(155%)",
      WebkitBackdropFilter: "blur(22px) saturate(155%)",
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
    arrow: {
      "--arrow-size": "8px",
      "--arrow-background": "{colors.foreground}",
      pointerEvents: "none",
    },
    arrowTip: {
      bg: "{colors.foreground}",
    },
  },
  variants: {
    size: {
      sm: {
        count: {
          w: "{sizes.avatar.sm}",
          h: "{sizes.avatar.sm}",
          fontSize: "{fontSizes.md}",
        },
      },
      md: {
        count: {
          w: "{sizes.avatar.md}",
          h: "{sizes.avatar.md}",
        },
      },
      lg: {
        count: {
          w: "{sizes.avatar.lg}",
          h: "{sizes.avatar.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
