import type { Recipe } from "@destyler-ui/system"
import {
  forcedGlassButton,
  forcedGlassSurface,
  glassPanelBlur,
  glassSheen,
  solidGlassPanel,
} from "../../shared/material"

export const floatingPanelRecipe = {
  slots: [
    "trigger",
    "positioner",
    "content",
    "header",
    "dragTrigger",
    "title",
    "closeTrigger",
    "body",
    "hint",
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
      color: "{colors.onPrimary}",
      rounded: "{radii.control}",
      bg: "{colors.primary}",
      p: "0 10px",
      borderColor: "{colors.primary}",
      shadow: "none",
      backgroundImage:
        "linear-gradient(178deg,rgb(255 255 255 / 28%),transparent 75%)",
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
      "&[aria-expanded=true]": {
        bg: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
      },
      "@media (hover: hover)": {
        "&:hover": {
          bg: "color-mix(in oklch,{colors.primary} 80%,transparent)",
          color: "{colors.onPrimary}",
        },
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.actionHover}",
          color: "{colors.onPrimary}",
        },
      },
      _forcedColors: {
        ...forcedGlassButton,
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.actionHover}",
        color: "{colors.onPrimary}",
      },
    },
    positioner: {
      position: "fixed !important",
      zIndex: "{zIndex.overlay}",
    },
    content: {
      boxSizing: "border-box",
      border: "1px solid {colors.glassEdge}",
      background: "{colors.popover}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.glassPanel}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      position: "relative !important",
      maxInlineSize: "calc(100vw - 16px)",
      maxBlockSize: "calc(100dvh - 16px)",
      overflow: "auto",
      overscrollBehavior: "contain",
      rounded: "{radii.lg}",
      bg: "{colors.popover}",
      backgroundImage: glassSheen,
      ...glassPanelBlur,
      "&:focus-visible": {
        outline: "2px solid transparent",
        outlineOffset: "-2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
      _forcedColors: {
        ...forcedGlassSurface,
      },
      "@media (prefers-reduced-transparency: reduce)": {
        ...solidGlassPanel,
      },
    },
    header: {
      display: "flex",
      alignItems: "start",
      gap: "{spacing.sm}",
      bg: "{colors.glassFrame}",
      rounded: "{radii.control}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
    },
    dragTrigger: {
      flex: "1",
      minInlineSize: "0",
    },
    title: {
      m: "0",
      py: "{spacing.xs}",
      fontSize: "{fontSizes.lg}",
      fontWeight: "{fontWeights.semibold}",
    },
    closeTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.outlineButtonBorder}",
      rounded: "999px",
      background: "{colors.surface}",
      color: "{colors.foreground}",
      px: "{spacing.md}",
      py: "{spacing.xs}",
      cursor: "pointer",
      fontWeight: "{fontWeights.medium}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      gap: "6px",
      bg: "{colors.outlineButtonSurface}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      borderColor: "{colors.outlineButtonBorder}",
      shadow: "none",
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
      "@media (hover: hover)": {
        "&:hover": {
          bg: "{colors.outlineButtonHover}",
          color: "{colors.foreground}",
        },
      },
      "&:hover": {
        bg: "{colors.glassSelected}",
      },
    },
    body: {
      minInlineSize: "0",
      overflowWrap: "anywhere",
    },
    hint: {
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      my: "{spacing.xs} {spacing.sm}",
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "0.8rem",
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "0.8rem",
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
        },
        content: {
          p: "{spacing.sm}",
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        trigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
        },
        content: {
          p: "{spacing.md}",
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        trigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
        },
        content: {
          p: "{spacing.lg}",
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
