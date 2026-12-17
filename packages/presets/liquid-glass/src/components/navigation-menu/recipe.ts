import type { Recipe } from "@destyler-ui/system"

export const navigationMenuRecipe = {
  slots: ["root", "list", "item", "trigger", "content", "panelLinks", "link"],
  base: {
    root: {
      minInlineSize: "0",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    list: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "0",
      listStyle: "none",
      p: "0",
      m: "0",
      justifyContent: "center",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.glassSelected}",
      rounded: "{radii.control}",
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
    item: {
      position: "relative",
      minInlineSize: "0",
      maxInlineSize: "100%",
    },
    trigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minH: "calc({sizes.control.md} + 4px)",
      border: "0",
      rounded: "{radii.control}",
      shadow: "none",
      bg: "transparent",
      color: "{colors.foreground}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      maxInlineSize: "100%",
      textDecoration: "none",
      lineHeight: "20px",
      textAlign: "start",
      p: "6px 10px",
      gap: "4px",
      fontWeight: "{fontWeights.medium}",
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
        bg: "color-mix(in oklch,{colors.mutedSurface} 50%,transparent)",
        "&:focus-visible": {
          bg: "{colors.mutedSurface}",
        },
        "& > span[aria-hidden=true]": {
          transform: "rotate(180deg)",
        },
        "@media (hover: hover)": {
          "&:hover": {
            bg: "{colors.mutedSurface}",
          },
        },
      },
      "&[aria-current=page]": {
        bg: "{colors.highlight}",
        fontWeight: "{fontWeights.semibold}",
        textDecoration: "underline",
        textUnderlineOffset: "0.2em",
      },
      "& > span[aria-hidden=true]": {
        fontSize: "0",
        lineHeight: "0",
        w: "12px",
        h: "12px",
        display: "grid",
        placeItems: "center",
        transition: "transform 150ms",
      },
      "& > span[aria-hidden=true]::after": {
        content: '""',
        display: "block",
        w: "12px",
        h: "12px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.highlight}",
        },
        "&:not(:disabled):hover": {
          bg: "{colors.mutedSurface}",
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
    link: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "flex-start",
      minH: "{sizes.control.md}",
      border: "0",
      rounded: "{radii.control}",
      shadow: "none",
      bg: "transparent",
      color: "{colors.foreground}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      maxInlineSize: "100%",
      textDecoration: "none",
      lineHeight: "20px",
      textAlign: "start",
      p: "8px",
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
        bg: "{colors.highlight}",
      },
      "&[aria-current=page]": {
        bg: "{colors.highlight}",
        fontWeight: "{fontWeights.semibold}",
        textDecoration: "underline",
        textUnderlineOffset: "0.2em",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.highlight}",
        },
        "&:not(:disabled):hover": {
          bg: "{colors.highlight}",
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
    content: {
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.panel}",
      p: "{spacing.1}",
      marginBlockStart: "8px",
      bg: "{colors.popover}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.glassPanel}",
      position: "absolute",
      insetBlockStart: "100%",
      insetInlineStart: "0",
      w: "max-content",
      maxInlineSize: "min(24rem,calc(100vw - 24px))",
      zIndex: "{zIndex.modal}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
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
    panelLinks: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "stretch",
      gap: "2px",
      listStyle: "none",
      p: "0",
      m: "0",
      flexDirection: "column",
      "& a": {
        display: "flex",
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
        },
        link: {
          minH: "{sizes.control.sm}",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
        trigger: {
          minH: "{sizes.control.lg}",
        },
        link: {
          minH: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
