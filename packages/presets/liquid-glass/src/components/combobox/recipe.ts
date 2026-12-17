import type { Recipe } from "@destyler-ui/system"

export const comboboxRecipe = {
  slots: [
    "root",
    "label",
    "control",
    "input",
    "clearTrigger",
    "trigger",
    "positioner",
    "content",
    "item",
    "itemText",
    "itemIndicator",
    "empty",
    "description",
  ],
  base: {
    root: {
      display: "grid",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
      minW: "0",
    },
    label: {
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1",
    },
    control: {
      display: "flex",
      alignItems: "stretch",
      gap: "0",
      shadow: "{shadows.control}",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.lg}",
      bg: "{colors.controlSurface}",
      boxShadow: "{shadows.glassControl}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderRadius: "{radii.control}",
      backgroundColor: "{colors.controlSurface}",
      color: "{colors.foreground}",
      "&:has([data-part=input]:focus-visible)": {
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
    input: {
      boxSizing: "border-box",
      flex: "1 1 auto",
      minW: "0",
      font: "inherit",
      px: "10px",
      border: "0",
      rounded: "{radii.md}",
      bg: "transparent",
      color: "{colors.foreground}",
      outline: "none",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:focus-visible": {
        outline: "none",
        shadow: "none",
      },
      "&::placeholder": {
        color: "{colors.secondary}",
        opacity: "1",
      },
    },
    clearTrigger: {
      border: "0",
      rounded: "999px",
      bg: "{colors.surface}",
      color: "{colors.secondary}",
      cursor: "pointer",
      display: "grid",
      placeItems: "center",
      p: "0",
      backgroundColor: "transparent",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "& > span": {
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
      "&:hover": {
        bg: "{colors.glassSelected}",
      },
    },
    trigger: {
      border: "0",
      rounded: "{radii.md}",
      bg: "{colors.surface}",
      color: "{colors.secondary}",
      cursor: "pointer",
      display: "grid",
      placeItems: "center",
      p: "0",
      backgroundColor: "transparent",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:focus-visible": {
        outline: "3px solid {colors.primary}",
        outlineOffset: "2px",
      },
      "& > span": {
        display: "none",
      },
      "&::after": {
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
    },
    content: {
      zIndex: "{zIndex.dropdown}",
      boxSizing: "border-box",
      maxH: "min(252px,var(--available-height,252px))",
      position: "relative",
      transformOrigin: "var(--transform-origin,center)",
      overflowY: "auto",
      overscrollBehavior: "contain",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.lg}",
      bg: "{colors.popover}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.glassPanel}",
      p: "4px",
      borderRadius: "{radii.panel}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      backgroundColor: "{colors.popover}",
      backdropFilter: "blur(22px) saturate(155%)",
      WebkitBackdropFilter: "blur(22px) saturate(155%)",
      "&[data-state=open]": {
        animation: "rd-liquid-glass-enter 100ms ease-out",
      },
      _reducedMotion: {
        animation: "none",
      },
      "&:empty": {
        border: "0",
        shadow: "none",
        p: "0",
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
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "{spacing.sm}",
      lineHeight: "20px",
      userSelect: "none",
      outline: "none",
      position: "relative",
      w: "100%",
      boxSizing: "border-box",
      p: "4px 32px 4px 6px",
      rounded: "{radii.md}",
      cursor: "default",
      borderRadius: "{radii.control}",
      "&[data-highlighted]": {
        bg: "{colors.highlight}",
        color: "{colors.foreground}",
        backgroundColor: "{colors.glassSelected}",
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
    itemIndicator: {
      position: "absolute",
      insetInlineEnd: "8px",
    },
    empty: {
      p: "8px 10px",
      m: "0",
      border: "1px solid {colors.hairline}",
      rounded: "{radii.md}",
      bg: "{colors.popover}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.overlay}",
    },
    description: {
      textStyle: "helper",
      m: "-8px 0 0",
      textAlign: "center",
      "@media (min-width: 640px)": {
        textAlign: "start",
      },
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minH: "calc({sizes.control.sm} - 2px)",
          fontSize: "{fontSizes.lg}",
          h: "calc({sizes.control.sm} - 2px)",
          lineHeight: "24px",
          "@media (min-width:768px)": {
            fontSize: "{fontSizes.md}",
            lineHeight: "20px",
          },
        },
        trigger: {
          minW: "24px",
        },
        clearTrigger: {
          minW: "24px",
        },
      },
      md: {
        input: {
          minH: "calc({sizes.control.md} - 2px)",
          fontSize: "{fontSizes.lg}",
          h: "calc({sizes.control.md} - 2px)",
          lineHeight: "24px",
          "@media (min-width:768px)": {
            fontSize: "{fontSizes.md}",
            lineHeight: "20px",
          },
        },
        trigger: {
          minW: "24px",
        },
        clearTrigger: {
          minW: "24px",
        },
      },
      lg: {
        input: {
          minH: "calc({sizes.control.lg} - 2px)",
          fontSize: "{fontSizes.lg}",
          h: "calc({sizes.control.lg} - 2px)",
          lineHeight: "24px",
          "@media (min-width:768px)": {
            fontSize: "{fontSizes.md}",
            lineHeight: "20px",
          },
        },
        trigger: {
          minW: "24px",
        },
        clearTrigger: {
          minW: "24px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
