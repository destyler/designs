import type { Recipe } from "@destyler-ui/system"

export const carouselRecipe = {
  slots: [
    "root",
    "itemGroup",
    "item",
    "control",
    "prevTrigger",
    "indicatorGroup",
    "indicator",
    "nextTrigger",
    "status",
  ],
  base: {
    root: {
      position: "relative",
      minInlineSize: "0",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
      "&:has([data-part=control])": {
        mx: "48px",
      },
    },
    item: {
      minInlineSize: "0",
      overflowWrap: "anywhere",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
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
    control: {
      display: "flex",
      alignItems: "center",
      flexWrap: "nowrap",
      gap: "{spacing.xs}",
      marginBlockStart: "{spacing.2}",
      position: "absolute",
      insetInline: "-48px",
      insetBlockStart: "50%",
      transform: "translateY(-50%)",
      justifyContent: "space-between",
      m: "0",
      pointerEvents: "none",
      "&:has([data-rd-dots=true])": {
        position: "static",
        transform: "none",
        marginBlockStart: "8px",
        justifyContent: "center",
      },
      "&:has([data-rd-dots=true]) > [data-part=prev-trigger], &:has([data-rd-dots=true]) > [data-part=next-trigger]":
        {
          position: "absolute",
          insetBlockStart: "calc(50% - 16px)",
          transform: "translateY(-50%)",
        },
      "&:has([data-rd-dots=true]) > [data-part=prev-trigger]": {
        insetInlineStart: "-48px",
      },
      "&:has([data-rd-dots=true]) > [data-part=next-trigger]": {
        insetInlineEnd: "-48px",
      },
    },
    prevTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minW: "32px",
      px: "{spacing.2}",
      border: "1px solid {colors.glassEdge}",
      rounded: "999px",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      fontWeight: "{fontWeights.medium}",
      cursor: "pointer",
      gap: "6px",
      p: "0",
      fontSize: "0",
      lineHeight: "0",
      whiteSpace: "nowrap",
      pointerEvents: "auto",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&[aria-disabled=true]": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&[aria-expanded=true]": {
        bg: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
      },
      "&::after": {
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
        "&:not([aria-disabled=true]):hover": {
          bg: "{colors.highlight}",
        },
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
    indicatorGroup: {
      display: "none",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "{spacing.xs}",
      "&[data-rd-dots=false]": {
        display: "none",
      },
      "&[data-rd-dots=true]": {
        display: "flex",
        gap: "0",
        pointerEvents: "auto",
      },
      "&[data-rd-dots=true] [data-part=indicator]": {
        minH: "24px",
        minW: "24px",
        w: "24px",
        h: "24px",
        p: "0",
        border: "0",
        rounded: "50%",
        bg: "transparent",
        fontSize: "0",
        color: "{colors.secondary}",
      },
      "&[data-rd-dots=true] [data-part=indicator]::after": {
        content: '""',
        w: "8px",
        h: "8px",
        rounded: "50%",
        bg: "currentColor",
      },
      "&[data-rd-dots=true] [data-part=indicator][aria-current=true]": {
        color: "{colors.primary}",
        bg: "transparent",
      },
      "&[data-rd-dots=true] [data-part=indicator]:focus-visible": {
        outline: "1px solid {colors.ringHalf}",
        outlineOffset: "0",
      },
      _forcedColors: {
        "&[data-rd-dots=true] [data-part=indicator]": {
          color: "CanvasText",
        },
        "&[data-rd-dots=true] [data-part=indicator][aria-current=true]": {
          color: "Highlight",
        },
      },
    },
    indicator: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minW: "{sizes.control.sm}",
      px: "{spacing.2}",
      border: "1px solid {colors.hairline}",
      rounded: "50%",
      shadow: "{shadows.glassKnob}",
      bg: "{colors.surface}",
      color: "{colors.foreground}",
      fontWeight: "{fontWeights.medium}",
      cursor: "pointer",
      minH: "{sizes.control.sm}",
      "&:focus-visible": {
        outline: "3px solid {colors.primary}",
        outlineOffset: "3px",
      },
      "&[aria-disabled=true]": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&[aria-current=true]": {
        bg: "{colors.primary}",
        color: "{colors.onPrimary}",
        borderColor: "{colors.primary}",
      },
      "@media (hover: hover)": {
        "&:not([aria-disabled=true]):hover": {
          bg: "{colors.highlight}",
        },
      },
    },
    nextTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minW: "32px",
      px: "{spacing.2}",
      border: "1px solid {colors.glassEdge}",
      rounded: "999px",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      fontWeight: "{fontWeights.medium}",
      cursor: "pointer",
      gap: "6px",
      p: "0",
      fontSize: "0",
      lineHeight: "0",
      whiteSpace: "nowrap",
      pointerEvents: "auto",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&[aria-disabled=true]": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&[aria-expanded=true]": {
        bg: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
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
        "&:not([aria-disabled=true]):hover": {
          bg: "{colors.highlight}",
        },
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
    status: {
      textStyle: "helper",
      m: "-1px",
      position: "absolute",
      w: "1px",
      h: "1px",
      p: "0",
      overflow: "hidden",
      clipPath: "inset(50%)",
      whiteSpace: "nowrap",
      borderWidth: "0",
    },
  },
  variants: {
    size: {
      sm: {
        item: {
          p: "0",
        },
        prevTrigger: {
          minH: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
        nextTrigger: {
          minH: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
        indicator: {
          minH: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        item: {
          p: "0",
        },
        prevTrigger: {
          w: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
          minH: "{sizes.control.sm}",
          px: "0",
          minW: "{sizes.control.sm}",
          fontSize: "0",
        },
        nextTrigger: {
          w: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
          minH: "{sizes.control.sm}",
          px: "0",
          minW: "{sizes.control.sm}",
          fontSize: "0",
        },
        indicator: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        item: {
          p: "0",
        },
        prevTrigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
        nextTrigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
        indicator: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
