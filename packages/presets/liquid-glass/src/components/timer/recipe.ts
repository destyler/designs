import type { Recipe } from "@destyler-ui/system"
import {
  forcedGlassButton,
  forcedGlassSurface,
  glassSheen,
} from "../../shared/material"

export const timerRecipe = {
  slots: ["root", "area", "control", "actionTrigger", "resetTrigger"],
  base: {
    root: {
      display: "grid",
      justifyItems: "start",
      gap: "{spacing.md}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
    },
    area: {
      maxInlineSize: "100%",
      fontVariantNumeric: "tabular-nums",
      fontWeight: "{fontWeights.semibold}",
      overflowWrap: "anywhere",
      letterSpacing: "-.025em",
    },
    control: {
      display: "flex",
      flexWrap: "wrap",
      gap: "{spacing.sm}",
    },
    actionTrigger: {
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
    resetTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.control}",
      background: "{colors.surface}",
      color: "{colors.foreground}",
      px: "{spacing.md}",
      py: "{spacing.xs}",
      cursor: "pointer",
      fontWeight: "{fontWeights.medium}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      gap: "6px",
      bg: "{colors.controlSurface}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      borderColor: "{colors.outlineButtonBorder}",
      shadow: "none",
      backgroundImage: glassSheen,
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
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
      },
      _forcedColors: {
        ...forcedGlassSurface,
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
    },
  },
  variants: {
    size: {
      sm: {
        area: {
          fontSize: "1rem",
        },
        actionTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "0.8rem",
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
        },
        resetTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "0.8rem",
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
        },
      },
      md: {
        area: {
          fontSize: "1.25rem",
        },
        actionTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
        },
        resetTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
        },
      },
      lg: {
        area: {
          fontSize: "1.5rem",
        },
        actionTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
        },
        resetTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
