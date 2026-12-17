import type { Recipe } from "@destyler-ui/system"
import { forcedGlassSurface, glassSheen } from "../../shared/material"

export const collapsibleRecipe = {
  slots: ["root", "trigger", "content"],
  base: {
    root: {
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    trigger: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      maxW: "100%",
      px: "12px",
      border: "1px solid {colors.glassEdge}",
      color: "{colors.foreground}",
      cursor: "pointer",
      fontWeight: "{fontWeights.medium}",
      boxSizing: "border-box",
      gap: "6px",
      rounded: "{radii.control}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      backgroundImage: glassSheen,
      "&[data-state=open]": {
        bg: "{colors.highlight}",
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
    content: {
      paddingBlockStart: "0",
      backgroundImage: glassSheen,
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
      _forcedColors: {
        ...forcedGlassSurface,
      },
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minH: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
        },
      },
      md: {
        trigger: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
        },
      },
      lg: {
        trigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
