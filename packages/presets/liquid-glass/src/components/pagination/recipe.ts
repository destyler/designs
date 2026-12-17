import type { Recipe } from "@destyler-ui/system"

export const paginationRecipe = {
  slots: ["root", "prevTrigger", "item", "ellipsis", "nextTrigger"],
  base: {
    root: {
      display: "flex",
      flexWrap: "wrap",
      w: "100%",
      mx: "auto",
      justifyContent: "center",
      alignItems: "center",
      gap: "2px",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    prevTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minH: "{sizes.control.md}",
      border: "1px solid {colors.glassEdge}",
      rounded: "999px",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      px: "10px",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      placeItems: "center",
      minInlineSize: "{sizes.control.md}",
      fontWeight: "{fontWeights.medium}",
      gap: "6px",
      paddingInlineStart: "6px",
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
      "&[aria-current=page]": {
        bg: "{colors.outlineButtonSurface}",
        borderColor: "{colors.outlineButtonBorder}",
        color: "{colors.foreground}",
        fontWeight: "{fontWeights.medium}",
      },
      "@media (max-width:639px)": {
        fontSize: "0",
        gap: "0",
        px: "0",
        minW: "{sizes.control.md}",
      },
      "&::before": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m15%2018-6-6%206-6%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      "@media (hover: hover)": {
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
    item: {
      boxSizing: "border-box",
      display: "inline-grid",
      alignItems: "center",
      justifyContent: "center",
      minH: "{sizes.control.md}",
      border: "1px solid transparent",
      rounded: "{radii.control}",
      shadow: "none",
      bg: "transparent",
      color: "{colors.foreground}",
      px: "10px",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      placeItems: "center",
      minInlineSize: "{sizes.control.md}",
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
      "&[aria-current=page]": {
        bg: "{colors.outlineButtonSurface}",
        borderColor: "{colors.outlineButtonBorder}",
        color: "{colors.foreground}",
        fontWeight: "{fontWeights.medium}",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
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
    nextTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minH: "{sizes.control.md}",
      border: "1px solid {colors.glassEdge}",
      rounded: "999px",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      px: "10px",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      placeItems: "center",
      minInlineSize: "{sizes.control.md}",
      fontWeight: "{fontWeights.medium}",
      gap: "6px",
      paddingInlineEnd: "6px",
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
      "&[aria-current=page]": {
        bg: "{colors.outlineButtonSurface}",
        borderColor: "{colors.outlineButtonBorder}",
        color: "{colors.foreground}",
        fontWeight: "{fontWeights.medium}",
      },
      "@media (max-width:639px)": {
        fontSize: "0",
        gap: "0",
        px: "0",
        minW: "{sizes.control.md}",
      },
      "&::after": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m9%2018%206-6-6-6%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      "@media (hover: hover)": {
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
    ellipsis: {
      display: "inline-grid",
      placeItems: "center",
      minInlineSize: "{sizes.control.md}",
      minBlockSize: "{sizes.control.md}",
      px: "10px",
      color: "{colors.secondary}",
      "&[data-rd-jump]": {
        appearance: "none",
        boxSizing: "border-box",
        border: "1px solid transparent",
        rounded: "{radii.lg}",
        bg: "transparent",
        font: "inherit",
        cursor: "pointer",
      },
      "&[data-rd-jump]:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&[data-rd-jump]:focus-visible": {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
      "@media (hover: hover)": {
        "&[data-rd-jump]:hover:not(:disabled)": {
          bg: "{colors.highlight}",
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
        prevTrigger: {
          minH: "{sizes.control.sm}",
          minInlineSize: "{sizes.control.sm}",
        },
        nextTrigger: {
          minH: "{sizes.control.sm}",
          minInlineSize: "{sizes.control.sm}",
        },
        item: {
          minH: "{sizes.control.sm}",
          minInlineSize: "{sizes.control.sm}",
        },
        ellipsis: {
          minBlockSize: "{sizes.control.sm}",
          minInlineSize: "{sizes.control.sm}",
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
        prevTrigger: {
          minH: "{sizes.control.lg}",
          minInlineSize: "{sizes.control.lg}",
        },
        nextTrigger: {
          minH: "{sizes.control.lg}",
          minInlineSize: "{sizes.control.lg}",
        },
        item: {
          minH: "{sizes.control.lg}",
          minInlineSize: "{sizes.control.lg}",
        },
        ellipsis: {
          minBlockSize: "{sizes.control.lg}",
          minInlineSize: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
