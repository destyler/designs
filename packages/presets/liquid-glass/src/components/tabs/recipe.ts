import type { Recipe } from "@destyler-ui/system"

export const tabsRecipe = {
  slots: ["root", "list", "trigger", "content", "indicator"],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      gap: "{spacing.2}",
      minW: "0",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
      "&[data-orientation=vertical]": {
        flexDirection: "row",
        alignItems: "start",
      },
    },
    list: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      boxSizing: "border-box",
      flexWrap: "nowrap",
      gap: "0",
      w: "fit-content",
      maxW: "100%",
      p: "3px",
      rounded: "999px",
      bg: "{colors.glassWell}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      "&[data-orientation=vertical]": {
        flexDirection: "column",
      },
      "&:not([data-orientation=vertical])": {
        h: "32px",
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
    trigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minW: "0",
      minH: "0",
      border: "1px solid transparent",
      rounded: "999px",
      shadow: "none",
      bg: "transparent",
      color: "{colors.tabsInactive}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      position: "relative",
      lineHeight: "20px",
      transitionProperty: "all",
      transitionDuration: "150ms",
      whiteSpace: "nowrap",
      maxW: "100%",
      fontWeight: "{fontWeights.medium}",
      p: "2px 6px",
      gap: "6px",
      "& > [data-rd-tab-label]": {
        minW: "0",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      },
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
      "&:is([data-selected],[aria-selected=true])": {
        bg: "{colors.glassSelected}",
        borderColor: "{colors.glassEdge}",
        color: "{colors.foreground}",
        shadow: "{shadows.glassControl}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.highlight}",
        },
        "&:not([data-disabled],:disabled):hover": {
          color: "{colors.foreground}",
        },
        "&[data-selected]:hover": {
          bg: "{colors.tabsActiveSurface}",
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
      '&[data-state="on"]': {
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
    indicator: {
      display: "none",
    },
    content: {
      flex: "1",
      outline: "none",
      minW: "0",
      overflowWrap: "anywhere",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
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
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minH: "calc({sizes.control.sm} - 7px)",
          fontSize: "{fontSizes.sm}",
          h: "calc({sizes.control.sm} - 7px)",
        },
        content: {
          fontSize: "{fontSizes.sm}",
        },
        list: {
          "&:not([data-orientation=vertical])": {
            h: "{sizes.control.sm}",
          },
        },
      },
      md: {
        trigger: {
          minH: "calc({sizes.control.md} - 7px)",
          fontSize: "{fontSizes.md}",
          h: "calc({sizes.control.md} - 7px)",
        },
        content: {
          fontSize: "{fontSizes.md}",
        },
        list: {
          "&:not([data-orientation=vertical])": {
            h: "{sizes.control.md}",
          },
        },
      },
      lg: {
        trigger: {
          minH: "calc({sizes.control.lg} - 7px)",
          fontSize: "{fontSizes.lg}",
          h: "calc({sizes.control.lg} - 7px)",
        },
        content: {
          fontSize: "{fontSizes.lg}",
        },
        list: {
          "&:not([data-orientation=vertical])": {
            h: "{sizes.control.lg}",
          },
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
