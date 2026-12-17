import type { Recipe } from "@destyler-ui/system"

export const autocompleteRecipe = {
  slots: [
    "root",
    "label",
    "control",
    "input",
    "anchor",
    "positioner",
    "content",
    "item",
    "itemText",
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
      border: "1px solid {colors.input}",
      rounded: "{radii.lg}",
      bg: "{colors.controlSurface}",
      boxShadow: "none",
      "&:has([data-part=input]:focus-visible)": {
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
    },
    input: {
      boxSizing: "border-box",
      flex: "1 1 auto",
      minW: "0",
      font: "inherit",
      px: "10px",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.control}",
      bg: "transparent",
      color: "{colors.foreground}",
      outline: "none",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      backgroundColor: "{colors.controlSurface}",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        shadow: "none",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&::placeholder": {
        color: "{colors.secondary}",
        opacity: "1",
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
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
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
    empty: {
      p: "8px 10px",
      m: "0",
      border: "1px solid {colors.hairline}",
      rounded: "{radii.md}",
      bg: "{colors.popover}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.overlay}",
      maxBlockSize: "var(--available-height,none)",
      overflow: "auto",
      overflowWrap: "anywhere",
    },
    description: {
      textStyle: "helper",
      m: "-8px 0 0",
      textAlign: "center",
      "@media (min-width: 640px)": {
        textAlign: "start",
      },
    },
    itemText: {
      minW: "0",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    anchor: {
      position: "relative",
      minW: "0",
    },
    positioner: {
      position: "absolute",
      insetInline: "0",
      insetBlockStart: "calc(100% + 6px)",
      zIndex: "{zIndex.dropdown}",
      maxInlineSize: "none",
      "&[data-placement=top]": {
        insetBlockStart: "auto",
        insetBlockEnd: "calc(100% + 6px)",
      },
      "&[data-position-strategy=fixed]": {
        position: "fixed",
        inset: "auto",
        insetInline: "auto",
        insetBlock: "auto",
        left: "var(--rd-autocomplete-left)",
        top: "var(--rd-autocomplete-top)",
        w: "var(--rd-autocomplete-width)",
      },
      "&[data-position-strategy=fixed][data-placement=top]": {
        transform: "translateY(-100%)",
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
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
