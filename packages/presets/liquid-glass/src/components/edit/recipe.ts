import type { Recipe } from "@destyler-ui/system"
import {
  forcedGlassButton,
  forcedGlassSurface,
  glassSheen,
} from "../../shared/material"

export const editRecipe = {
  slots: [
    "root",
    "label",
    "area",
    "preview",
    "input",
    "control",
    "editTrigger",
    "submitTrigger",
    "cancelTrigger",
  ],
  base: {
    root: {
      display: "grid",
      minW: "0",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
    },
    label: {
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1",
      userSelect: "none",
      overflowWrap: "anywhere",
    },
    area: {
      minW: "0",
    },
    preview: {
      overflowWrap: "anywhere",
      "&[data-placeholder-shown]": {
        color: "{colors.secondary}",
      },
    },
    input: {
      boxSizing: "border-box",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
      color: "{colors.foreground}",
      font: "inherit",
      px: "{spacing.md}",
      w: "min(22rem, 100%)",
      shadow: "{shadows.glassControl}",
      paddingInline: "10px",
      backgroundImage: glassSheen,
      rounded: "{radii.control}",
      bg: "{colors.controlSurface}",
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
      "&::placeholder": {
        color: "{colors.secondary}",
        opacity: "1",
      },
      _forcedColors: {
        ...forcedGlassSurface,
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
    control: {
      display: "flex",
      flexWrap: "wrap",
      gap: "{spacing.sm}",
      alignItems: "center",
      minW: "0",
    },
    editTrigger: {
      boxSizing: "border-box",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.glassEdge}",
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
      rounded: "{radii.control}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      p: "0 10px",
      fontSize: "{fontSizes.md}",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      borderColor: "{colors.outlineButtonBorder}",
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
    submitTrigger: {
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
    cancelTrigger: {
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
  },
  variants: {
    size: {
      sm: {
        input: {
          minH: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
        editTrigger: {
          minH: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
        },
        submitTrigger: {
          minH: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
        },
        cancelTrigger: {
          minH: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
        },
      },
      md: {
        input: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
        editTrigger: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
        },
        submitTrigger: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
        },
        cancelTrigger: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
        },
      },
      lg: {
        input: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
        editTrigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
        },
        submitTrigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
        },
        cancelTrigger: {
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
