import type { Recipe } from "@destyler-ui/system"
import {
  forcedGlassButton,
  forcedGlassSurface,
  glassSheen,
} from "../../shared/material"

export const fileUploadRecipe = {
  slots: [
    "root",
    "label",
    "trigger",
    "itemGroup",
    "item",
    "itemName",
    "itemDeleteTrigger",
    "status",
  ],
  base: {
    root: {
      display: "grid",
      minW: "0",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
      justifyItems: "start",
    },
    label: {
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1",
      userSelect: "none",
      overflowWrap: "anywhere",
    },
    trigger: {
      boxSizing: "border-box",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
      color: "{colors.onPrimary}",
      font: "inherit",
      px: "{spacing.md}",
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      fontWeight: "{fontWeights.medium}",
      cursor: "pointer",
      overflowWrap: "anywhere",
      borderColor: "{colors.primary}",
      gap: "6px",
      rounded: "{radii.control}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.primary}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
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
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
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
          bg: "color-mix(in oklch,{colors.primary} 80%,transparent)",
          color: "{colors.onPrimary}",
        },
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          opacity: "0.9",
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
    itemGroup: {
      display: "grid",
      w: "100%",
      gap: "{spacing.xs}",
      p: "0",
      m: "0",
      listStyle: "none",
    },
    item: {
      display: "flex",
      flexWrap: "wrap",
      gap: "{spacing.sm}",
      alignItems: "center",
      minW: "0",
      justifyContent: "space-between",
      backgroundImage: glassSheen,
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
      _forcedColors: {
        ...forcedGlassSurface,
      },
    },
    itemName: {
      minW: "0",
      overflowWrap: "anywhere",
    },
    itemDeleteTrigger: {
      boxSizing: "border-box",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.outlineButtonBorder}",
      color: "{colors.foreground}",
      font: "inherit",
      px: "{spacing.md}",
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      fontWeight: "{fontWeights.medium}",
      cursor: "pointer",
      overflowWrap: "anywhere",
      gap: "6px",
      rounded: "999px",
      shadow: "none",
      bg: "{colors.outlineButtonSurface}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      borderColor: "{colors.outlineButtonBorder}",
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
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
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
    status: {
      m: "0",
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      overflowWrap: "anywhere",
      minW: "0",
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minH: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
        },
        itemDeleteTrigger: {
          minH: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
        },
      },
      md: {
        trigger: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
        },
        itemDeleteTrigger: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
        },
      },
      lg: {
        trigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
        },
        itemDeleteTrigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
