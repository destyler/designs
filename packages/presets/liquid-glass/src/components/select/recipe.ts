import type { Recipe } from "@destyler-ui/system"
import {
  forcedGlassSurface,
  glassPanelBlur,
  glassSheen,
  solidGlassPanel,
} from "../../shared/material"

export const selectRecipe = {
  slots: [
    "root",
    "control",
    "trigger",
    "valueText",
    "indicator",
    "label",
    "positioner",
    "content",
    "item",
    "itemText",
    "itemIndicator",
    "description",
    "empty",
    "error",
  ],
  base: {
    root: {
      gridTemplateColumns: "minmax(0,1fr)",
      display: "grid",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
    },
    trigger: {
      minW: "0",
      boxSizing: "border-box",
      fontFamily: "{fonts.body}",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      transitionProperty:
        "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
      transitionDuration: "150ms",
      outline: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "6px",
      w: "fit-content",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
      color: "{colors.foreground}",
      cursor: "pointer",
      textAlign: "start",
      shadow: "{shadows.glassControl}",
      userSelect: "none",
      backgroundImage: glassSheen,
      rounded: "{radii.control}",
      bg: "{colors.controlSurface}",
      "&[data-placeholder-shown]": {
        color: "{colors.secondary}",
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        color: "{colors.destructive}",
        "&:focus-visible": {
          borderColor: "{colors.invalidBorder}",
          shadow: "0 0 0 3px {colors.invalidRing}",
          _forcedColors: {
            outline: "2px solid Highlight",
            shadow: "none",
          },
        },
        _forcedColors: {
          outline: "1px solid CanvasText",
          shadow: "none",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "0.5",
        cursor: "not-allowed",
      },
      "&:focus-visible": {
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "@media (hover: hover)": {
        "&:hover": {
          bg: "{colors.controlHover}",
        },
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
      },
      _forcedColors: {
        ...forcedGlassSurface,
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
    },
    label: {
      overflowWrap: "anywhere",
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1",
      "&:is([data-invalid],[aria-invalid=true])": {
        color: "{colors.destructive}",
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
      },
    },
    valueText: {
      display: "block",
      minW: "0",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      flex: "1",
      textAlign: "start",
    },
    indicator: {
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: "0",
      w: "16px",
      h: "16px",
      color: "{colors.secondary}",
      opacity: "1",
      fontSize: "0",
      lineHeight: "0",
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
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%,-50%)",
      },
    },
    positioner: {
      maxInlineSize: "min(calc(100vw - 16px),var(--available-width,100vw))",
      "&:has(> .rd-empty)": {
        display: "grid",
        gridTemplateAreas: '"popup"',
        gridTemplateColumns: "minmax(0,1fr)",
      },
      "&:has(> .rd-empty) > [data-part=content], &:has(> .rd-empty) > .rd-empty":
        {
          gridArea: "popup",
        },
      "&:has(> [data-part=content][data-state=open]) > .rd-empty:not([hidden])":
        {
          animation: "rd-liquid-glass-enter 100ms ease-out",
          _reducedMotion: {
            animation: "none",
          },
        },
    },
    content: {
      zIndex: "{zIndex.modal}",
      position: "relative",
      transformOrigin: "var(--transform-origin,center)",
      boxSizing: "border-box",
      minW: "min(max(9rem,var(--reference-width)),calc(100vw - 16px),var(--available-width,100vw))",
      maxInlineSize: "min(calc(100vw - 16px),var(--available-width,100vw))",
      maxH: "var(--available-height,calc(100dvh - 2rem))",
      overflowX: "hidden",
      overflowY: "auto",
      overscrollBehavior: "contain",
      p: "4px",
      fontSize: "{fontSizes.md}",
      border: "1px solid {colors.glassEdge}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.glassPanel}",
      backgroundImage: glassSheen,
      rounded: "{radii.panel}",
      bg: "{colors.popover}",
      ...glassPanelBlur,
      "&[data-state=open]": {
        animation: "rd-liquid-glass-enter 100ms ease-out",
      },
      _reducedMotion: {
        animation: "none",
      },
      _forcedColors: {
        ...forcedGlassSurface,
      },
      "@media (prefers-reduced-transparency: reduce)": {
        ...solidGlassPanel,
      },
    },
    item: {
      display: "flex",
      w: "100%",
      boxSizing: "border-box",
      alignItems: "center",
      gap: "6px",
      lineHeight: "20px",
      outline: "none",
      userSelect: "none",
      position: "relative",
      cursor: "default",
      rounded: "{radii.control}",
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
        opacity: "0.5",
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
    itemText: {
      minW: "0",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    itemIndicator: {
      position: "absolute",
      insetInlineEnd: "8px",
      top: "50%",
      transform: "translateY(-50%)",
      w: "16px",
      h: "16px",
      display: "grid",
      placeItems: "center",
      fontSize: "0",
      lineHeight: "0",
      color: "inherit",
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
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M20%206%209%2017l-5-5%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
    },
    description: {
      textStyle: "helper",
      overflowWrap: "anywhere",
      m: "-8px 0 0",
      textAlign: "center",
      "@media (min-width: 640px)": {
        textAlign: "start",
      },
    },
    empty: {
      textStyle: "helper",
      m: "0",
      boxSizing: "border-box",
      minW: "0",
      minH: "36px",
      display: "grid",
      alignContent: "center",
      textAlign: "center",
      overflowWrap: "anywhere",
      p: "8px 12px",
      pointerEvents: "none",
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,center)",
    },
    error: {
      textStyle: "helper",
      overflowWrap: "anywhere",
      color: "{colors.destructive}",
      marginBlockStart: "4px",
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
          p: "8px 8px 8px 10px",
          fontSize: "{fontSizes.md}",
          rounded: "{radii.md}",
        },
        item: {
          p: "4px 32px 4px 6px",
        },
      },
      md: {
        trigger: {
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
          p: "8px 8px 8px 10px",
          fontSize: "{fontSizes.md}",
        },
        item: {
          p: "4px 32px 4px 6px",
        },
      },
      lg: {
        trigger: {
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
          p: "8px 8px 8px 10px",
          fontSize: "{fontSizes.md}",
        },
        item: {
          p: "4px 32px 4px 6px",
        },
      },
    },
    variant: {
      outline: {},
      filled: {
        trigger: {
          bg: "{colors.highlight}",
          borderColor: "{colors.hairline}",
          "&:focus-visible": {
            borderColor: "{colors.primary}",
          },
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "outline",
  },
} satisfies Recipe
